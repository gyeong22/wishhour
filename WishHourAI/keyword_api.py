from __future__ import annotations

import json
import os
import re
from typing import Any

import torch
from flask import Flask, jsonify, request
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig


DEVELOPER_PROMPT = (
    "Extract core keywords from a Korean wish sentence. "
    'Output JSON only with schema: {"keywords":["..."]}. '
    "Return 1 to 3 keywords. Remove duplicates and stopwords."
)

FEW_SHOTS = [
    ("토익 990 넘기고 원하는 회사에 취업하고 싶어", {"keywords": ["토익 990", "취업"]}),
    ("내일은 10시간 푹 자고 싶다", {"keywords": ["잠", "10시간 수면"]}),
    ("키움이 홈런 치고 이겼으면 좋겠다", {"keywords": ["키움", "홈런", "승리"]}),
    ("한 번에 깔끔하게 끝나게 해줘", {"keywords": ["한 번에", "깔끔하게", "끝내기"]}),
]

BASE_MODEL = os.getenv("BASE_MODEL_NAME", "Qwen/Qwen3-8B")
ADAPTER_PATH = os.getenv("ADAPTER_PATH", "model/keyword-qlora")
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8000"))

app = Flask(__name__)

_tokenizer = None
_model = None


def extract_json_text(text: str) -> str | None:
    match = re.search(r"\{[\s\S]*\}", text)
    if not match:
        return None
    return match.group(0)


def parse_keywords(text: str) -> list[str]:
    raw_json = extract_json_text(text)
    if raw_json is None:
        return []
    try:
        obj = json.loads(raw_json)
        keywords = obj.get("keywords", [])
        if not isinstance(keywords, list):
            return []
        out: list[str] = []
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


def build_messages(content: str) -> list[dict[str, Any]]:
    messages: list[dict[str, Any]] = [{"role": "system", "content": DEVELOPER_PROMPT}]
    for user_text, assistant_json in FEW_SHOTS:
        messages.append({"role": "user", "content": user_text})
        messages.append(
            {"role": "assistant", "content": json.dumps(assistant_json, ensure_ascii=False)}
        )
    messages.append({"role": "user", "content": content})
    return messages


def load_model_once() -> tuple[Any, Any]:
    global _tokenizer, _model
    if _tokenizer is not None and _model is not None:
        return _tokenizer, _model

    if not torch.cuda.is_available():
        raise RuntimeError("CUDA GPU is required for this QLoRA inference server.")

    use_bf16 = torch.cuda.is_bf16_supported()
    compute_dtype = torch.bfloat16 if use_bf16 else torch.float16

    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL, trust_remote_code=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_use_double_quant=True,
        bnb_4bit_compute_dtype=compute_dtype,
    )
    base_model = AutoModelForCausalLM.from_pretrained(
        BASE_MODEL,
        trust_remote_code=True,
        device_map={"": 0},
        quantization_config=bnb_config,
    )
    model = PeftModel.from_pretrained(base_model, ADAPTER_PATH)
    model.eval()

    _tokenizer = tokenizer
    _model = model
    return _tokenizer, _model


@app.get("/health")
def health():
    return jsonify({"status": "ok"}), 200


@app.post("/keywords/extract")
def keywords_extract():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be JSON object"}), 400

    text = payload.get("text")
    if not isinstance(text, str) or not text.strip():
        return jsonify({"error": "`text` must be a non-empty string"}), 400
    text = text.strip()

    max_new_tokens = int(payload.get("max_new_tokens", 96))
    temperature = float(payload.get("temperature", 0.1))
    top_p = float(payload.get("top_p", 0.9))

    try:
        tokenizer, model = load_model_once()
    except Exception as e:
        return jsonify({"error": f"model load failed: {e}"}), 500

    messages = build_messages(text)
    prompt = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    inputs = tokenizer(prompt, return_tensors="pt").to(model.device)

    with torch.no_grad():
        output_ids = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            do_sample=True,
            temperature=temperature,
            top_p=top_p,
            eos_token_id=tokenizer.eos_token_id,
            pad_token_id=tokenizer.eos_token_id,
        )

    gen_ids = output_ids[0][inputs["input_ids"].shape[1] :]
    gen_text = tokenizer.decode(gen_ids, skip_special_tokens=True).strip()
    keywords = parse_keywords(gen_text)

    return (
        jsonify(
            {
                "text": text,
                "keywords": keywords,
                # "raw_output": gen_text,
                "model": BASE_MODEL,
                # "adapter_path": ADAPTER_PATH,
            }
        ),
        200,
    )


if __name__ == "__main__":
    app.run(host=HOST, port=PORT)
