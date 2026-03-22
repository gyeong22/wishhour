package com.star.wishhourbe.keyword.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import com.pgvector.PGvector;

@Getter
@Entity
@Table(name = "keyword_embedding")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AttributeOverride(name = "id", column = @Column(name = "keyword_embedding_id"))
public class KeywordEmbedding extends BaseEntity {

    @Column(name = "keyword_id", nullable = false)
    private Long keywordId;

    @JdbcTypeCode(SqlTypes.VECTOR)
    @Column(name = "embedding", nullable = false, columnDefinition = "vector")
    private float[] embedding;

    @Column(name = "embedding_model", nullable = false, length = 100)
    private String embeddingModel;

    @Builder
    public KeywordEmbedding(Long keywordId, float[] embedding, String embeddingModel) {
        this.keywordId = keywordId;
        this.embedding = embedding;
        this.embeddingModel = embeddingModel;
    }

    public void updateEmbedding(float[] embedding, String embeddingModel) {
        this.embedding = embedding;
        this.embeddingModel = embeddingModel;
    }
}