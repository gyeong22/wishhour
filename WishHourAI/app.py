# py:3.10, tf:2.10
import tensorflow as tf
import numpy as np
import pickle

maxlen = 1000
base_path = "./model/"
model_path = base_path + "vdcnn_model_with_kogpt2.h5"
tokenizer_path = base_path + "tokenizer_with_kogpt2.pickle"

model = tf.keras.models.load_model(model_path)
with open(tokenizer_path, "rb") as f:
    tokenizer = pickle.load(f)

print(type(tokenizer))
print(model.inputs)

if tokenizer.pad_token is None:
    tokenizer.pad_token = tokenizer.eos_token

def preprocess_text(text):
    return text.lower()

def predict_text(text):
    sentence = preprocess_text(text)

    encoded_sentence = tokenizer.encode_plus(
        sentence,
        max_length=maxlen,
        padding="max_length",
        truncation=True
    )["input_ids"]

    x = np.array([encoded_sentence], dtype=np.int32)

    prediction = model.predict(x, verbose=0)[0][0]
    return float(prediction)

import time as t

while True:
    text = input("Enter the sentence you want to test: ")
    start_time = t.time()
    result = predict_text(text)
    end_time = t.time()
    print("score:", result)
    print("This sentence contains abusive language." if result >= 0.5 else "It's a normal sentence.")
    print(f"Execution time: {end_time - start_time:.4f} seconds.")