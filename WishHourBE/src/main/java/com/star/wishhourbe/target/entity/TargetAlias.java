package com.star.wishhourbe.target.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 소원 대상 별칭(TargetAlias) 엔티티
 *
 * Target의 다양한 별칭을 관리합니다.
 * 같은 대상을 여러 이름과 표기법으로 검색할 수 있도록 지원합니다.
 *
 * 예시:
 * - Target: "나무"
 * - TargetAlias들:
 *   1. alias_name: "나무", normalized_alias: "나무"
 *   2. alias_name: "tree", normalized_alias: "tree"
 *   3. alias_name: "TREE", normalized_alias: "tree"
 *   4. alias_name: "木", normalized_alias: "木"
 *
 * 특징:
 * - normalized_alias로 대소문자, 언어 구분 없이 검색 가능
 * - 유저의 검색 편의성을 위해 다양한 표기법 지원
 */
@Entity
@Table(name = "target_alias")
@Getter
@NoArgsConstructor
public class TargetAlias extends BaseEntity {

    /**
     * 소원 대상 (N:1 관계)
     * TargetAlias는 하나의 Target에만 속함
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recipient_target_id", nullable = false)
    private Target target;

    /**
     * 별칭의 원본 이름
     * 유저가 입력한 그대로의 형태
     * 예: "나무", "tree", "TREE", "木"
     */
    @Column(name = "alias_name")
    private String aliasName;

    /**
     * 정규화된 별칭 이름
     * 검색 시 사용되는 표준화된 형태
     * 예: 모든 영문은 소문자, 공백 제거 등
     * NOT NULL 
     */
    @Column(name = "normalized_alias", nullable = false)
    private String normalizedAlias;

    public TargetAlias(Target target, String aliasName, String normalizedAlias) {
        this.target = target;
        this.aliasName = aliasName;
        this.normalizedAlias = normalizedAlias;
    }

    public static TargetAlias of(Target target, String aliasName, String normalizedAlias) {
        return new TargetAlias(target, aliasName, normalizedAlias);
    }

    void setTarget(Target target) {
        this.target = target;
    }
}
