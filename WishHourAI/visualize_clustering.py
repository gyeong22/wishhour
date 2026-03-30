import argparse
import os

import matplotlib.pyplot as plt
import numpy as np
import psycopg2

from clustering import pick_representative, read_embeddings, run_clustering


def pca_2d(X: np.ndarray) -> np.ndarray:
    """Project normalized embeddings to 2D via PCA using SVD."""
    if len(X) == 0:
        return np.empty((0, 2), dtype=np.float32)
    if X.shape[0] == 1:
        return np.array([[0.0, 0.0]], dtype=np.float32)

    Xc = X - X.mean(axis=0, keepdims=True)
    u, s, _ = np.linalg.svd(Xc, full_matrices=False)
    coords = u[:, :2] * s[:2]

    if coords.shape[1] == 1:
        coords = np.hstack([coords, np.zeros((coords.shape[0], 1), dtype=coords.dtype)])
    return coords.astype(np.float32)


def labels_to_clusters(labels: np.ndarray):
    groups = {}
    for i, label in enumerate(labels.tolist()):
        groups.setdefault(int(label), []).append(i)
    return groups


def fetch_db_groups(conn):
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT
                kg.group_id,
                kg.representation_name,
                k.keyword,
                kgm.is_representative,
                kgm.similarity_score
            FROM keyword_group_member kgm
            JOIN keyword_group kg ON kg.group_id = kgm.group_id
            JOIN keyword k ON k.keyword_id = kgm.keyword_id
            ORDER BY kg.group_id, kgm.is_representative DESC, kgm.similarity_score DESC, k.keyword
            """
        )
        rows = cur.fetchall()

    groups = {}
    for group_id, rep_name, keyword, is_rep, similarity in rows:
        g = groups.setdefault(
            int(group_id),
            {"representation_name": rep_name, "members": []},
        )
        g["members"].append(
            {
                "keyword": keyword,
                "is_representative": bool(is_rep),
                "similarity_score": float(similarity) if similarity is not None else None,
            }
        )
    return groups


def print_db_groups(groups):
    if not groups:
        print("No rows found in keyword_group / keyword_group_member.")
        return

    print("\n===== DB GROUP MEMBERS =====")
    for group_id in sorted(groups.keys()):
        group = groups[group_id]
        rep_name = group["representation_name"]
        members = group["members"]
        print(f"[group_id={group_id}] rep='{rep_name}' members={len(members)}")
        for m in members:
            marker = "*" if m["is_representative"] else "-"
            sim = m["similarity_score"]
            sim_text = f"{sim:.4f}" if sim is not None else "None"
            print(f"  {marker} {m['keyword']} (sim={sim_text})")
    print("===== END DB GROUP MEMBERS =====\n")


def plot_clusters(
    coords: np.ndarray,
    labels: np.ndarray,
    meta,
    X: np.ndarray,
    output_path: str,
    title: str,
    show: bool,
    max_annotations: int,
):
    plt.figure(figsize=(11, 8))

    scatter = plt.scatter(
        coords[:, 0],
        coords[:, 1],
        c=labels,
        cmap="tab20",
        s=38,
        alpha=0.86,
        edgecolors="white",
        linewidths=0.4,
    )

    plt.title(title)
    plt.xlabel("PCA-1")
    plt.ylabel("PCA-2")
    cb = plt.colorbar(scatter)
    cb.set_label("Cluster ID")

    clusters = labels_to_clusters(labels)
    sorted_cluster_ids = sorted(clusters.keys())
    for cluster_id in sorted_cluster_ids[:max_annotations]:
        idxs = clusters[cluster_id]
        center = coords[idxs].mean(axis=0)
        rep_idx = pick_representative(X, idxs)
        rep_keyword = meta[rep_idx]["keyword"]
        plt.text(
            float(center[0]),
            float(center[1]),
            f"{cluster_id}: {rep_keyword}",
            fontsize=8,
            bbox={"facecolor": "white", "edgecolor": "none", "alpha": 0.65, "pad": 1.5},
        )

    plt.tight_layout()
    plt.savefig(output_path, dpi=220)
    if show:
        plt.show()
    plt.close()

def main():
    plt.rc('font', family = 'Malgun Gothic')

    p = argparse.ArgumentParser(description="Visualize keyword embedding clusters with matplotlib.")
    
    p.add_argument("--host", default=os.getenv("DB_HOST"))
    p.add_argument("--port", type=int, default=int(os.getenv("DB_PORT")))
    p.add_argument("--dbname", default=os.getenv("DB_NAME"))
    p.add_argument("--user", default=os.getenv("DB_USERNAME"))
    p.add_argument("--password", default=os.getenv("DB_PASSWORD"))

    p.add_argument("--algorithm", choices=["kmeans", "knn", "dbscan"], default="kmeans")
    p.add_argument("--n-clusters", type=int, default=20)
    p.add_argument("--random-state", type=int, default=42)
    p.add_argument("--k", type=int, default=10)
    p.add_argument("--min-similarity", type=float, default=0.82)
    p.add_argument("--eps", type=float, default=0.18)
    p.add_argument("--min-samples", type=int, default=3)

    p.add_argument("--output", default="cluster_plot.png")
    p.add_argument("--title", default="Keyword Clustering (PCA 2D)")
    p.add_argument("--show", action="store_true", help="Display plot window in addition to saving file.")
    p.add_argument(
        "--max-annotations",
        type=int,
        default=25,
        help="Maximum number of cluster labels to draw.",
    )
    p.add_argument(
        "--print-db-groups",
        action="store_true",
        help="Print keywords grouped by group_id from DB tables.",
    )
    args = p.parse_args()

    conn = psycopg2.connect(
        host=args.host,
        port=args.port,
        dbname=args.dbname,
        user=args.user,
        password=args.password,
    )

    try:
        meta, X = read_embeddings(conn)
        db_groups = fetch_db_groups(conn) if args.print_db_groups else {}
    finally:
        conn.close()

    if len(meta) == 0:
        print("No embeddings found.")
        return

    labels = run_clustering(
        X,
        args.algorithm,
        n_clusters=args.n_clusters,
        random_state=args.random_state,
        k=args.k,
        min_similarity=args.min_similarity,
        eps=args.eps,
        min_samples=args.min_samples,
    )
    coords = pca_2d(X)

    plot_clusters(
        coords=coords,
        labels=labels,
        meta=meta,
        X=X,
        output_path=args.output,
        title=args.title,
        show=args.show,
        max_annotations=args.max_annotations,
    )

    n_clusters = len(set(labels.tolist()))
    print(f"Saved cluster plot to {args.output} | points={len(meta)} | clusters={n_clusters}")
    if args.print_db_groups:
        print_db_groups(db_groups)


if __name__ == "__main__":
    main()
