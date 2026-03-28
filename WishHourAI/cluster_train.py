import argparse
import os
from collections import defaultdict

import numpy as np
import psycopg2
from openpyxl import Workbook
from sklearn.cluster import KMeans, SpectralClustering
from sklearn.metrics import silhouette_score

from clustering import pick_representative, read_embeddings


def labels_to_groups(labels):
    groups = defaultdict(list)
    for idx, label in enumerate(labels.tolist()):
        groups[int(label)].append(idx)
    return groups


def build_rows(meta, X, labels, anchor_idxs=None):
    anchor_set = set(anchor_idxs or [])
    groups = labels_to_groups(labels)
    rows = []
    for _, idxs in sorted(groups.items(), key=lambda x: (len(x[1]) * -1, x[0])):
        anchor_in_group = [i for i in idxs if i in anchor_set]
        rep_idx = anchor_in_group[0] if anchor_in_group else pick_representative(X, idxs)
        rep_keyword = meta[rep_idx]["keyword"]
        for i in idxs:
            rows.append((rep_keyword, meta[i]["keyword"]))
    return rows, groups


def safe_silhouette(X, labels):
    unique_count = len(set(labels.tolist()))
    if unique_count <= 1 or unique_count >= len(labels):
        return None
    return float(silhouette_score(X, labels, metric="cosine"))


def run_knn_spectral(X, target_groups, knn_k, random_state):
    n_clusters = min(max(2, int(target_groups)), len(X))
    n_neighbors = min(max(2, int(knn_k)), max(2, len(X) - 1))
    model = SpectralClustering(
        n_clusters=n_clusters,
        affinity="nearest_neighbors",
        n_neighbors=n_neighbors,
        assign_labels="kmeans",
        random_state=random_state,
    )
    return model.fit_predict(X).astype(np.int32)


def find_anchor_indices(meta, anchors):
    by_keyword = {m["keyword"]: idx for idx, m in enumerate(meta)}
    found = []
    missing = []
    for a in anchors:
        if a in by_keyword:
            found.append(by_keyword[a])
        else:
            missing.append(a)
    return found, missing


def run_seeded_kmeans(X, target_groups, anchor_idxs, random_state):
    n = len(X)
    k = min(max(2, int(target_groups)), n)
    a = min(len(anchor_idxs), k)
    rng = np.random.default_rng(random_state + k)

    init = np.empty((k, X.shape[1]), dtype=np.float32)
    for i in range(a):
        init[i] = X[anchor_idxs[i]]

    if k > a:
        candidate_idxs = np.array([i for i in range(n) if i not in set(anchor_idxs[:a])], dtype=np.int32)
        if len(candidate_idxs) >= (k - a):
            picked = rng.choice(candidate_idxs, size=(k - a), replace=False)
        else:
            picked = rng.choice(np.arange(n), size=(k - a), replace=False)
        init[a:] = X[picked]

    model = KMeans(n_clusters=k, init=init, n_init=1, random_state=random_state)
    return model.fit_predict(X).astype(np.int32)


def run_knn_target_sweep(meta, X, args):
    anchors = [s.strip() for s in args.anchors.split(",") if s.strip()]
    anchor_idxs, missing_anchors = find_anchor_indices(meta, anchors)

    if anchors:
        print(f"anchors={anchors}")
    if missing_anchors:
        print(f"missing_anchors={missing_anchors} (not found in keyword table)")

    results = {}
    for target in range(args.target_min_groups, args.target_max_groups + 1):
        if anchor_idxs:
            labels = run_seeded_kmeans(
                X,
                target_groups=target,
                anchor_idxs=anchor_idxs,
                random_state=args.random_state,
            )
            method = "seeded_kmeans"
        else:
            labels = run_knn_spectral(
                X,
                target_groups=target,
                knn_k=args.knn_k,
                random_state=args.random_state,
            )
            method = "knn_spectral"

        rows, groups = build_rows(meta, X, labels, anchor_idxs=anchor_idxs)
        counts = [len(v) for v in groups.values()]
        singleton_ratio = (sum(1 for c in counts if c == 1) / len(counts)) if counts else 0.0
        results[target] = {
            "rows": rows,
            "labels": labels,
            "target_groups": target,
            "group_count": len(groups),
            "method": method,
            "singleton_ratio": singleton_ratio,
            "silhouette_cosine": safe_silhouette(X, labels),
        }
    return results


def save_excel(path, results):
    wb = Workbook()
    ws_summary = wb.active
    ws_summary.title = "summary"
    ws_summary.append(
        [
            "target_groups",
            "actual_groups",
            "method",
            "singleton_ratio",
            "silhouette_cosine",
        ]
    )

    for target in sorted(results.keys()):
        r = results[target]
        sil = "" if r["silhouette_cosine"] is None else round(r["silhouette_cosine"], 6)
        ws_summary.append(
            [
                r["target_groups"],
                r["group_count"],
                r["method"],
                round(r["singleton_ratio"], 6),
                sil,
            ]
        )

    for target in sorted(results.keys()):
        ws = wb.create_sheet(title=f"knn_g{target}")
        ws.append(["그룹 대표값", "키워드명"])
        for rep, keyword in results[target]["rows"]:
            ws.append([rep, keyword])

    wb.save(path)


def main():
    p = argparse.ArgumentParser(
        description="Run KNN-only clustering (without similarity threshold) for target groups and export Excel."
    )
    
    
    p.add_argument("--host", default=os.getenv("DB_HOST"))
    p.add_argument("--port", type=int, default=int(os.getenv("DB_PORT")))
    p.add_argument("--dbname", default=os.getenv("DB_NAME"))
    p.add_argument("--user", default=os.getenv("DB_USERNAME"))
    p.add_argument("--password", default=os.getenv("DB_PASSWORD"))

    p.add_argument("--knn-k", type=int, default=10)
    p.add_argument("--random-state", type=int, default=42)
    p.add_argument("--target-min-groups", type=int, default=20)
    p.add_argument("--target-max-groups", type=int, default=50)
    p.add_argument(
        "--anchors",
        default="취업,건강,행복,돈,지구",
        help="Comma-separated anchor keywords. If found, seeded KMeans is used.",
    )
    p.add_argument("--output", default="cluster_train_knn_20_50.xlsx")
    args = p.parse_args()

    if args.target_min_groups > args.target_max_groups:
        raise ValueError("target-min-groups must be <= target-max-groups")

    conn = psycopg2.connect(
        host=args.host,
        port=args.port,
        dbname=args.dbname,
        user=args.user,
        password=args.password,
    )
    try:
        meta, X = read_embeddings(conn)
    finally:
        conn.close()

    if len(meta) == 0:
        print("No embeddings found.")
        return

    results = run_knn_target_sweep(meta, X, args)
    save_excel(args.output, results)

    print(f"Saved Excel: {args.output}")
    for target in sorted(results.keys()):
        r = results[target]
        sil = "N/A" if r["silhouette_cosine"] is None else f"{r['silhouette_cosine']:.4f}"
        print(
            f"target={target} actual={r['group_count']} "
            f"method={r['method']} knn_k={args.knn_k} silhouette={sil}"
        )


if __name__ == "__main__":
    main()
