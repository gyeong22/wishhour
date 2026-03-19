from __future__ import annotations

import os
import pickle
from typing import List

import numpy as np
import tensorflow as tf
from flask import Flask, jsonify, request

MAXLEN = 1000
THRESHOLD_DEFAULT = 0.5
BASE_PATH = "./model"
MODEL_PATH = os.path.join(BASE_PATH, "vdcnn_model_with_kogpt2.h5")
TOKENIZER_PATH = os.path.join(BASE_PATH, "tokenizer_with_kogpt2.pickle")

app = Flask(__name__)

model = tf.keras.models.load_model(MODEL_PATH)
with open(TOKENIZER_PATH, "rb") as f:
    tokenizer = pickle.load(f)

if tokenizer.pad_token is None:
    tokenizer.pad_token = tokenizer.eos_token


def preprocess_text(text: str) -> str:
    return text.lower().strip()


def encode_text(text: str) -> List[int]:
    return tokenizer.encode_plus(
        preprocess_text(text),
        max_length=MAXLEN,
        padding="max_length",
        truncation=True
    )["input_ids"]


def predict_score(text: str) -> float:
    x = np.array([encode_text(text)], dtype=np.int32)
    prediction = model.predict(x, verbose=0)[0][0]
    return float(prediction)


def predict_scores(texts: List[str]) -> List[float]:
    x = np.array([encode_text(text) for text in texts], dtype=np.int32)
    predictions = model.predict(x, verbose=0).reshape(-1)
    return [float(score) for score in predictions]


def validate_text(value) -> str:
    if not isinstance(value, str):
        raise ValueError("`text` must be a string")

    text = value.strip()
    if not text:
        raise ValueError("`text` must not be empty")

    return text


def validate_threshold(value) -> float:
    try:
        threshold = float(value)
    except (TypeError, ValueError):
        raise ValueError("`threshold` must be a number")

    if not 0.0 <= threshold <= 1.0:
        raise ValueError("`threshold` must be between 0 and 1")

    return threshold


@app.get("/health")
def health():
    return jsonify({"status": "ok"}), 200


@app.post("/moderate/predict")
def predict():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be JSON object"}), 400

    try:
        text = validate_text(payload.get("text"))
        threshold = validate_threshold(payload.get("threshold", THRESHOLD_DEFAULT))
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

    score = round(predict_score(text), 4)

    return jsonify({
        "text": text,
        "score": score,
        "threshold": threshold,
        "is_abusive": score >= threshold
    }), 200


@app.post("/moderate/predict/batch")
def predict_batch():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be JSON object"}), 400

    texts = payload.get("texts")
    if not isinstance(texts, list) or len(texts) == 0:
        return jsonify({"error": "`texts` must be a non-empty string array"}), 400

    try:
        threshold = validate_threshold(payload.get("threshold", THRESHOLD_DEFAULT))
        cleaned_texts = [validate_text(text) for text in texts]
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

    scores = predict_scores(cleaned_texts)

    results = []
    for text, score in zip(cleaned_texts, scores):
        rounded_score = round(score, 4)
        results.append({
            "text": text,
            "score": rounded_score,
            "threshold": threshold,
            "is_abusive": rounded_score >= threshold
        })

    return jsonify({
        "count": len(results),
        "results": results
    }), 200


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)