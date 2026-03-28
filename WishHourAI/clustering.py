import argparse
import os
from collections import defaultdict
from datetime import datetime, timezone

import numpy as np
import psycopg2
from sklearn.cluster import DBSCAN, KMeans
from sklearn.neighbors import NearestNeighbors

def parse_pgvector_text(v: str) -> np.ndarray:
    v = v.strip()
    if not (v.startswith("[") and v.endswith("]")):
        raise ValueError(f"Unexpected vector format: {v[:40]}")
    body = v[1:-1].strip()
    if not body:
        return np.array([], dtype=np.float32)
    return np.fromstring(body, sep=",", dtype=np.float32)


def l2_normalize(X: np.ndarray) -> np.ndarray:
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    norms[norms == 0] = 1.0
    return X / norms


def read_embeddings(conn):
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT k.keyword_id, k.keyword, ke.embedding::text
            FROM keyword_embedding ke
            JOIN keyword k ON k.keyword_id = ke.keyword_id
            WHERE ke.embedding IS NOT NULL
            ORDER BY k.keyword_id
            """
        )
        rows = cur.fetchall()

    if not rows:
        return [], np.empty((0, 0), dtype=np.float32)

    meta = []
    vecs = []
    dim = None

    for keyword_id, keyword, emb_text in rows:
        vec = parse_pgvector_text(emb_text)
        if dim is None:
            dim = len(vec)
        elif len(vec) != dim:
            raise ValueError(f"Embedding dimension mismatch: keyword_id={keyword_id}")
        meta.append({"keyword_id": keyword_id, "keyword": keyword})
        vecs.append(vec)

    X = np.vstack(vecs).astype(np.float32)
    X = l2_normalize(X)  # cosine 계산용 정규화
    return meta, X


# ---------- CLUSTERING ----------
class UnionFind:
    def __init__(self, n):
        self.p = list(range(n))
        self.r = [0] * n

    def find(self, x):
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]
            x = self.p[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return
        if self.r[ra] < self.r[rb]:
            self.p[ra] = rb
        elif self.r[ra] > self.r[rb]:
            self.p[rb] = ra
        else:
            self.p[rb] = ra
            self.r[ra] += 1


def cluster_knn_cosine(X: np.ndarray, k: int = 10, min_similarity: float = 0.82) -> np.ndarray:
    """
    kNN 그래프를 만들고, similarity >= min_similarity 인 엣지만 연결해 컴포넌트를 클러스터로 사용.
    반환: labels (0..C-1)
    """
    n = len(X)
    if n == 0:
        return np.array([], dtype=np.int32)
    if n == 1:
        return np.array([0], dtype=np.int32)

    k_eff = min(k + 1, n)  # 자기 자신 포함
    nn = NearestNeighbors(n_neighbors=k_eff, metric="cosine")
    nn.fit(X)
    distances, indices = nn.kneighbors(X)

    uf = UnionFind(n)
    for i in range(n):
        for d, j in zip(distances[i], indices[i]):
            if i == j:
                continue
            sim = 1.0 - float(d)
            if sim >= min_similarity:
                uf.union(i, int(j))

    root_to_label = {}
    labels = np.empty(n, dtype=np.int32)
    next_label = 0
    for i in range(n):
        r = uf.find(i)
        if r not in root_to_label:
            root_to_label[r] = next_label
            next_label += 1
        labels[i] = root_to_label[r]
    return labels


def cluster_dbscan_cosine(X: np.ndarray, eps: float = 0.18, min_samples: int = 3) -> np.ndarray:
    if len(X) == 0:
        return np.array([], dtype=np.int32)
    model = DBSCAN(metric="cosine", eps=eps, min_samples=min_samples)
    raw = model.fit_predict(X)  # -1(outlier) 포함 가능
    if np.all(raw == -1):
        # 전부 아웃라이어면 각각 단일 클러스터로 처리
        return np.arange(len(X), dtype=np.int32)

    # -1은 각자 독립 클러스터로 승격
    labels = raw.copy()
    max_label = labels[labels >= 0].max() if np.any(labels >= 0) else -1
    for i in range(len(labels)):
        if labels[i] == -1:
            max_label += 1
            labels[i] = max_label
    return labels.astype(np.int32)


def cluster_kmeans(X: np.ndarray, n_clusters: int = 20, random_state: int = 42) -> np.ndarray:
    if len(X) == 0:
        return np.array([], dtype=np.int32)
    k = min(max(1, int(n_clusters)), len(X))
    model = KMeans(n_clusters=k, random_state=random_state, n_init=20)
    return model.fit_predict(X).astype(np.int32)


def run_clustering(X: np.ndarray, algorithm: str, **kwargs) -> np.ndarray:
    if algorithm == "kmeans":
        return cluster_kmeans(
            X,
            n_clusters=kwargs.get("n_clusters", 20),
            random_state=kwargs.get("random_state", 42),
        )
    if algorithm == "knn":
        return cluster_knn_cosine(
            X,
            k=kwargs.get("k", 10),
            min_similarity=kwargs.get("min_similarity", 0.82),
        )
    if algorithm == "dbscan":
        return cluster_dbscan_cosine(
            X,
            eps=kwargs.get("eps", 0.18),
            min_samples=kwargs.get("min_samples", 3),
        )
    raise ValueError(f"Unsupported algorithm: {algorithm}")


def labels_to_clusters(labels: np.ndarray):
    groups = defaultdict(list)
    for idx, label in enumerate(labels.tolist()):
        groups[int(label)].append(idx)
    return list(groups.values())


def pick_representative(X: np.ndarray, idxs):
    if len(idxs) == 1:
        return idxs[0]
    sub = X[idxs]
    sim = sub @ sub.T
    return idxs[int(np.argmax(sim.sum(axis=1)))]


# ---------- IO: WRITE ----------
def write_groups(conn, meta, X, clusters, sync_keyword_group_id=False):
    now = datetime.now(timezone.utc)

    with conn.cursor() as cur:
        cur.execute("DELETE FROM keyword_group_member")
        if sync_keyword_group_id:
            cur.execute("UPDATE keyword SET group_id = NULL")
        cur.execute("DELETE FROM keyword_group")

        group_cnt = 0
        member_cnt = 0

        for idxs in clusters:
            rep_idx = pick_representative(X, idxs)
            rep_name = meta[rep_idx]["keyword"][:100]

            cur.execute(
                """
                INSERT INTO keyword_group (group_id, representation_name, created_at, updated_at)
                VALUES (nextval('basic_id_sequence'), %s, %s, %s)
                RETURNING group_id
                """,
                (rep_name, now, now),
            )
            group_id = cur.fetchone()[0]
            group_cnt += 1

            rep_vec = X[rep_idx]
            for i in idxs:
                keyword_id = meta[i]["keyword_id"]
                is_rep = (i == rep_idx)
                similarity = round(float(np.dot(X[i], rep_vec)), 6)

                cur.execute(
                    """
                    INSERT INTO keyword_group_member
                    (keyword_group_member_id, group_id, keyword_id, is_representative, similarity_score, created_at, updated_at)
                    VALUES (nextval('basic_id_sequence'), %s, %s, %s, %s, %s, %s)
                    """,
                    (group_id, keyword_id, is_rep, similarity, now, now),
                )
                member_cnt += 1

                if sync_keyword_group_id:
                    cur.execute(
                        "UPDATE keyword SET group_id = %s WHERE keyword_id = %s",
                        (group_id, keyword_id),
                    )

    conn.commit()
    return group_cnt, member_cnt


# ---------- MAIN ----------
def main():
    p = argparse.ArgumentParser()
    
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

    p.add_argument(
        "--sync-keyword-group-id",
        dest="sync_keyword_group_id",
        action="store_true",
        help="Also update keyword.group_id with the clustered group_id (default: enabled).",
    )
    p.add_argument(
        "--no-sync-keyword-group-id",
        dest="sync_keyword_group_id",
        action="store_false",
        help="Do not update keyword.group_id.",
    )
    p.set_defaults(sync_keyword_group_id=True)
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
        clusters = labels_to_clusters(labels)

        g, m = write_groups(
            conn,
            meta,
            X,
            clusters,
            sync_keyword_group_id=args.sync_keyword_group_id,
        )
        print(
            f"Done. algorithm={args.algorithm}, keywords={len(meta)}, groups={g}, members={m}"
        )
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


if __name__ == "__main__":
    main()
