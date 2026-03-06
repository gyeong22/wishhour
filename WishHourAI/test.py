# py:3.10, tf:2.10
import tensorflow as tf
import numpy as np
import pickle
import time as t
import csv
from collections import defaultdict

# ====== Config ======
MAXLEN = 1000
BASE_PATH = "./model/"
MODEL_PATH = BASE_PATH + "vdcnn_model_with_kogpt2.h5"
TOKENIZER_PATH = BASE_PATH + "tokenizer_with_kogpt2.pickle"

CSV_PATH = "./eval_data.csv"   # text,label 컬럼
THRESHOLD_DEFAULT = 0.5
THRESHOLD_STEP = 0.01
BATCH_WARMUP = 3               # 워밍업 횟수 (첫 추론 느린 문제 완화)
SHOW_MISTAKES = 20             # 오탐/미탐 예시 출력 개수

# ====== Load model & tokenizer ======
model = tf.keras.models.load_model(MODEL_PATH)
with open(TOKENIZER_PATH, "rb") as f:
    tokenizer = pickle.load(f)

print("tokenizer:", type(tokenizer))
print("model.inputs:", model.inputs)

# GPT2 계열: pad_token이 없을 수 있으므로 eos로 지정
if getattr(tokenizer, "pad_token", None) is None:
    tokenizer.pad_token = tokenizer.eos_token


def preprocess_text(text: str) -> str:
    return text.lower()


def predict_score(text: str) -> float:
    sentence = preprocess_text(text)
    encoded = tokenizer.encode_plus(
        sentence,
        max_length=MAXLEN,
        padding="max_length",
        truncation=True
    )["input_ids"]

    x = np.array([encoded], dtype=np.int32)
    y = model.predict(x, verbose=0)[0][0]
    return float(y)


def load_eval_csv(path: str):
    texts, labels = [], []
    with open(path, "r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        if "text" not in reader.fieldnames or "label" not in reader.fieldnames:
            raise ValueError("CSV must contain columns: text,label")
        for row in reader:
            texts.append(str(row["text"]))
            labels.append(int(row["label"]))
    return texts, np.array(labels, dtype=np.int32)


def confusion_counts(y_true, y_pred):
    # TN, FP, FN, TP
    tn = int(((y_true == 0) & (y_pred == 0)).sum())
    fp = int(((y_true == 0) & (y_pred == 1)).sum())
    fn = int(((y_true == 1) & (y_pred == 0)).sum())
    tp = int(((y_true == 1) & (y_pred == 1)).sum())
    return tn, fp, fn, tp


def precision_recall_f1(tn, fp, fn, tp):
    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0
    return precision, recall, f1


def percentile(xs, p):
    xs = sorted(xs)
    if not xs:
        return 0.0
    k = int(np.ceil((p / 100) * len(xs))) - 1
    k = max(0, min(k, len(xs) - 1))
    return float(xs[k])


def main():
    texts, y_true = load_eval_csv(CSV_PATH)
    print(f"\nLoaded {len(texts)} samples from {CSV_PATH}")

    # ====== Warmup ======
    for _ in range(BATCH_WARMUP):
        _ = predict_score("warmup")

    # ====== Inference ======
    scores = np.zeros(len(texts), dtype=np.float32)
    latencies = []

    for i, text in enumerate(texts):
        st = t.time()
        s = predict_score(text)
        et = t.time()
        scores[i] = s
        latencies.append(et - st)

    print("\n=== Latency (seconds per sample) ===")
    print(f"p50: {percentile(latencies, 50)*1000:.2f} ms")
    print(f"p95: {percentile(latencies, 95)*1000:.2f} ms")
    print(f"p99: {percentile(latencies, 99)*1000:.2f} ms")
    print(f"mean: {float(np.mean(latencies))*1000:.2f} ms")

    # ====== Metrics @ default threshold ======
    y_pred_05 = (scores >= THRESHOLD_DEFAULT).astype(np.int32)
    tn, fp, fn, tp = confusion_counts(y_true, y_pred_05)
    p, r, f1 = precision_recall_f1(tn, fp, fn, tp)

    print(f"\n=== Metrics @ threshold={THRESHOLD_DEFAULT:.2f} ===")
    print(f"Precision: {p:.4f}")
    print(f"Recall:    {r:.4f}")
    print(f"F1:        {f1:.4f}")
    print("Confusion Matrix [[TN FP],[FN TP]]")
    print(f"[[{tn} {fp}],")
    print(f" [{fn} {tp}]]")

    # ====== Best threshold sweep ======
    best = {"t": 0.5, "precision": p, "recall": r, "f1": f1, "tn": tn, "fp": fp, "fn": fn, "tp": tp}
    for tval in np.arange(0.0, 1.0001, THRESHOLD_STEP):
        y_pred = (scores >= tval).astype(np.int32)
        tn_, fp_, fn_, tp_ = confusion_counts(y_true, y_pred)
        p_, r_, f1_ = precision_recall_f1(tn_, fp_, fn_, tp_)
        if f1_ > best["f1"]:
            best = {"t": float(tval), "precision": p_, "recall": r_, "f1": f1_,
                    "tn": tn_, "fp": fp_, "fn": fn_, "tp": tp_}

    print("\n=== Best threshold by F1 ===")
    print(f"Best t:    {best['t']:.2f}")
    print(f"Precision: {best['precision']:.4f}")
    print(f"Recall:    {best['recall']:.4f}")
    print(f"F1:        {best['f1']:.4f}")
    print("Confusion Matrix [[TN FP],[FN TP]]")
    print(f"[[{best['tn']} {best['fp']}],")
    print(f" [{best['fn']} {best['tp']}]]")

    # ====== Mistake examples (using best threshold) ======
    tbest = best["t"]
    mistakes = []
    for text, yt, ys in zip(texts, y_true, scores):
        yp = 1 if ys >= tbest else 0
        if yp != yt:
            # 임계값과의 거리(확신 오답 우선)
            mistakes.append((abs(float(ys) - tbest), float(ys), int(yt), text))

    mistakes.sort(reverse=True)

    print(f"\n=== Mistakes (top {SHOW_MISTAKES}) @ t={tbest:.2f} ===")
    for i, (dist, ys, yt, text) in enumerate(mistakes[:SHOW_MISTAKES], start=1):
        print(f"{i:02d}. score={ys:.4f} true={yt} text={text[:120]}")

    # ====== Optional: class score summary ======
    stats = defaultdict(list)
    for yt, ys in zip(y_true, scores):
        stats[int(yt)].append(float(ys))

    print("\n=== Score summary by label ===")
    for lab in sorted(stats.keys()):
        arr = stats[lab]
        print(f"label={lab}  n={len(arr)}  mean={np.mean(arr):.4f}  p50={percentile(arr,50):.4f}  p95={percentile(arr,95):.4f}")

    print("\nDone.")


if __name__ == "__main__":
    main()