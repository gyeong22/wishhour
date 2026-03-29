import argparse
import json
import re

import torch
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig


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


def extract_json_text(text: str):
    match = re.search(r"\{[\s\S]*\}", text)
    if not match:
        return None
    return match.group(0)


def parse_keywords(text: str):
    raw_json = extract_json_text(text)
    if raw_json is None:
        return []
    try:
        obj = json.loads(raw_json)
        keywords = obj.get("keywords", [])
        if not isinstance(keywords, list):
            return []
        out = []
        seen = set()
        for k in keywords:
            if not isinstance(k, str):
                continue
            s = k.strip()
            if not s or s in seen:
                continue
            seen.add(s)
            out.append(s)
        return out[:3]
    except json.JSONDecodeError:
        return []


def build_messages(content: str):
    messages = [{"role": "system", "content": DEVELOPER_PROMPT}]
    for user_text, assistant_json in FEW_SHOTS:
        messages.append({"role": "user", "content": user_text})
        messages.append(
            {"role": "assistant", "content": json.dumps(assistant_json, ensure_ascii=False)}
        )
    messages.append({"role": "user", "content": content})
    return messages


def main():
    p = argparse.ArgumentParser(description="Run keyword extraction inference with QLoRA adapter")
    p.add_argument(
        "--base_model",
        "--base_model_name",
        dest="base_model_name",
        default="Qwen/Qwen3-8B",
    )
    p.add_argument("--adapter_path", required=True)
    p.add_argument("--text", required=True)
    p.add_argument("--max_new_tokens", type=int, default=96)
    p.add_argument("--temperature", type=float, default=0.1)
    p.add_argument("--top_p", type=float, default=0.9)
    args = p.parse_args()

    base_model_name = args.base_model_name
    tokenizer = AutoTokenizer.from_pretrained(base_model_name, trust_remote_code=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_use_double_quant=True,
        bnb_4bit_compute_dtype=torch.bfloat16,
    )
    base_model = AutoModelForCausalLM.from_pretrained(
        base_model_name,
        trust_remote_code=True,
        device_map="auto",
        quantization_config=bnb_config,
    )
    model = PeftModel.from_pretrained(base_model, args.adapter_path)
    model.eval()

    messages = build_messages(args.text)
    prompt = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    inputs = tokenizer(prompt, return_tensors="pt").to(model.device)

    with torch.no_grad():
        output_ids = model.generate(
            **inputs,
            max_new_tokens=args.max_new_tokens,
            do_sample=True,
            temperature=args.temperature,
            top_p=args.top_p,
            eos_token_id=tokenizer.eos_token_id,
            pad_token_id=tokenizer.eos_token_id,
        )

    gen_ids = output_ids[0][inputs["input_ids"].shape[1] :]
    gen_text = tokenizer.decode(gen_ids, skip_special_tokens=True).strip()
    keywords = parse_keywords(gen_text)

    print("raw_output:")
    print(gen_text)
    print("parsed_keywords:")
    print(json.dumps({"keywords": keywords}, ensure_ascii=False))


if __name__ == "__main__":
    main()
