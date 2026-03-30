import argparse
import json
import inspect
import time
from pathlib import Path

import torch
import torch.nn.functional as F
from datasets import load_dataset
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    BitsAndBytesConfig,
    DataCollatorForSeq2Seq,
    EarlyStoppingCallback,
    Trainer,
    TrainingArguments,
)


class CausalLMTrainer(Trainer):
    def compute_loss(self, model, inputs, return_outputs=False, num_items_in_batch=None):
        labels = inputs.get("labels")
        if labels is None:
            labels = inputs["input_ids"].clone()
            attention_mask = inputs.get("attention_mask")
            if attention_mask is not None:
                labels = labels.masked_fill(attention_mask == 0, -100)
        outputs = model(
            input_ids=inputs["input_ids"],
            attention_mask=inputs.get("attention_mask"),
        )
        logits = outputs.get("logits") if isinstance(outputs, dict) else outputs.logits

        shift_logits = logits[..., :-1, :].contiguous()
        shift_labels = labels[..., 1:].contiguous()
        loss = F.cross_entropy(
            shift_logits.view(-1, shift_logits.size(-1)),
            shift_labels.view(-1),
            ignore_index=-100,
        )
        return (loss, outputs) if return_outputs else loss


DEVELOPER_PROMPT = (
    "Extract core keywords from a Korean wish sentence. "
    'Output JSON only with schema: {"keywords":["..."]}. '
    "Return 1 to 3 keywords. Remove duplicates and stopwords."
)


FEW_SHOTS = [
    (
        "시험 통과하고 토익 990점 맞아서 취업하고싶다",
        {"keywords": ["통과", "토익 990", "취업"]},
    ),
    (
        "하루에 10시간씩 잘 수 있으면 좋겠어 다들 잠을 많이 자라고",
        {"keywords": ["잠", "10시간 수면"]},
    ),
    (
        "이번에는 키움이 너무너무 잘해서 한 경기에 홈런을 10개 치면 좋겠어. 제발 정신 차리고 똑바로 해라",
        {"keywords": ["키움", "홈런", "정신 차리기"]},
    ),
    (
        "키워드 좀 한 번에 잘 뽑히면 좋겠다... 제발제발 나 이거 그만하고싶어 한 번에 돼라 좀 오류좀 안나게 하라고",
        {"keywords": ["키워드", "한 번에", "성공"]},
    ),
]


def build_text(tokenizer, content: str, keywords):
    messages = [{"role": "system", "content": DEVELOPER_PROMPT}]
    for user_text, assistant_json in FEW_SHOTS:
        messages.append({"role": "user", "content": user_text})
        messages.append(
            {
                "role": "assistant",
                "content": json.dumps(assistant_json, ensure_ascii=False),
            }
        )
    messages.append({"role": "user", "content": content})
    messages.append(
        {
            "role": "assistant",
            "content": json.dumps({"keywords": keywords}, ensure_ascii=False),
        }
    )
    return tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=False,
    )


def preprocess_builder(tokenizer, max_length: int):
    def _preprocess(example):
        text = build_text(tokenizer, example["content"], example["keywords"])
        tokenized = tokenizer(
            text,
            truncation=True,
            max_length=max_length,
            padding=False,
        )
        return tokenized

    return _preprocess


def parse_args():
    p = argparse.ArgumentParser(description="QLoRA training for Korean keyword extraction")
    p.add_argument(
        "--model_name_or_path",
        "--base_model_name",
        dest="base_model_name",
        default="Qwen/Qwen3-8B",
        help="Hugging Face model id or local model path",
    )
    p.add_argument("--train_file", default="qlora_dataset_train.jsonl")
    p.add_argument("--valid_file", default="qlora_dataset_valid.jsonl")
    p.add_argument("--output_dir", default="model/keyword-qlora")
    p.add_argument("--max_length", type=int, default=1024)
    p.add_argument("--batch_size", type=int, default=2)
    p.add_argument("--grad_accum", type=int, default=8)
    p.add_argument("--lr", type=float, default=2e-4)
    p.add_argument("--epochs", type=float, default=2.0)
    p.add_argument("--warmup_steps", type=int, default=20)
    p.add_argument("--logging_steps", type=int, default=10)
    p.add_argument("--save_steps", type=int, default=200)
    p.add_argument("--early_stopping_patience", type=int, default=3)
    p.add_argument("--early_stopping_threshold", type=float, default=0.0)
    p.add_argument("--lora_r", type=int, default=32)
    p.add_argument("--lora_alpha", type=int, default=64)
    p.add_argument("--lora_dropout", type=float, default=0.05)
    return p.parse_args()


def main():
    has_cuda = torch.cuda.is_available()
    print(f"cuda_available={has_cuda}")
    print(f"cuda_device_count={torch.cuda.device_count()}")
    if not has_cuda:
        raise RuntimeError("CUDA GPU is required for QLoRA training. Current runtime is CPU-only.")
    print(f"cuda_device_name={torch.cuda.get_device_name(0)}")
    
    args = parse_args()
    Path(args.output_dir).mkdir(parents=True, exist_ok=True)

    base_model_name = args.base_model_name
    tokenizer = AutoTokenizer.from_pretrained(base_model_name, trust_remote_code=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    use_bf16 = torch.cuda.is_bf16_supported()
    compute_dtype = torch.bfloat16 if use_bf16 else torch.float16

    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_use_double_quant=True,
        bnb_4bit_compute_dtype=compute_dtype,
    )

    model = AutoModelForCausalLM.from_pretrained(
        base_model_name,
        trust_remote_code=True,
        device_map={"": 0},
        quantization_config=bnb_config,
    )
    model = prepare_model_for_kbit_training(model)
    model.config.use_cache = False

    lora_config = LoraConfig(
        r=args.lora_r,
        lora_alpha=args.lora_alpha,
        lora_dropout=args.lora_dropout,
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        task_type="CAUSAL_LM",
        bias="none",
    )
    model = get_peft_model(model, lora_config)

    data_files = {"train": args.train_file, "validation": args.valid_file}
    t0 = time.perf_counter()
    dataset = load_dataset("json", data_files=data_files)
    print("dataset loaded")
    print(f"dataset load elapsed={time.perf_counter() - t0:.2f}s")

    preprocess = preprocess_builder(tokenizer, args.max_length)
    t1 = time.perf_counter()
    train_ds = dataset["train"].map(preprocess, remove_columns=dataset["train"].column_names)
    print("train preprocess done")
    print(f"train preprocess elapsed={time.perf_counter() - t1:.2f}s")
    t2 = time.perf_counter()
    eval_ds = dataset["validation"].map(
        preprocess, remove_columns=dataset["validation"].column_names
    )
    print("eval preprocess done")
    print(f"eval preprocess elapsed={time.perf_counter() - t2:.2f}s")

    ta_kwargs = {
        "output_dir": args.output_dir,
        "per_device_train_batch_size": args.batch_size,
        "per_device_eval_batch_size": max(1, args.batch_size),
        "gradient_accumulation_steps": args.grad_accum,
        "learning_rate": args.lr,
        "num_train_epochs": args.epochs,
        "warmup_steps": args.warmup_steps,
        "logging_steps": args.logging_steps,
        "save_steps": args.save_steps,
        "eval_steps": args.save_steps,
        "load_best_model_at_end": True,
        "metric_for_best_model": "eval_loss",
        "greater_is_better": False,
        "bf16": use_bf16,
        "fp16": not use_bf16,
        "optim": "adamw_torch",
        "lr_scheduler_type": "cosine",
        "save_total_limit": 3,
        "report_to": "none",
        "gradient_checkpointing": True,
    }
    sig = inspect.signature(TrainingArguments.__init__)
    if "evaluation_strategy" in sig.parameters:
        ta_kwargs["evaluation_strategy"] = "steps"
    else:
        ta_kwargs["eval_strategy"] = "steps"
    training_args = TrainingArguments(**ta_kwargs)

    trainer = CausalLMTrainer(
        model=model,
        args=training_args,
        train_dataset=train_ds,
        eval_dataset=eval_ds,
        callbacks=[
            EarlyStoppingCallback(
                early_stopping_patience=args.early_stopping_patience,
                early_stopping_threshold=args.early_stopping_threshold,
            )
        ],
        data_collator=DataCollatorForSeq2Seq(
            tokenizer=tokenizer,
            model=model,
            padding=True,
            label_pad_token_id=-100,
            return_tensors="pt",
        ),
    )

    trainer.train()
    metrics = trainer.evaluate()
    print(f"final_eval={metrics}")
    model.save_pretrained(args.output_dir)
    tokenizer.save_pretrained(args.output_dir)
    print(f"Saved adapter/tokenizer to: {args.output_dir}")


if __name__ == "__main__":
    main()
