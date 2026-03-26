package com.star.wishhourbe.target.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/**
 * 소원 대상(Target) 엔티티
 *
 * 유저가 소원을 보낼 수 있는 대상을 나타냅니다.
 * 연예인, 사물, 자연현상 등 다양한 비유저 수신자를 저장합니다.
 *
 * 특징:
 * - 유저가 직접 생성 (회원가입 방식 X)
 * - 다양한 별칭(TargetAlias)을 가질 수 있음
 * - 예: "나무" = "tree" = "TREE" = "木" (모두 같은 Target)
 */
@Entity
@Table(
        name = "target",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_target_category_name",
                columnNames = {"category_id", "name"}
        )
)
@Getter
@NoArgsConstructor
@AttributeOverride(name = "id", column = @Column(name = "target_id"))
public class Target extends BaseEntity {
    /**
     * 소원 대상의 기본 이름
     * 예: "나무", "연예인이름" 등
     */
    @Column(name = "name")
    private String name;

    // TargetCategoryCode enum
//    @Enumerated(EnumType.STRING)
    @Column(name = "category_id", nullable = false)
    private Long categoryId;

    /**
     * 이 Target이 가지고 있는 별칭 목록
     * 같은 대상을 여러 이름으로 부를 수 있음
     */
//    @OneToMany(mappedBy = "target", cascade = CascadeType.ALL)
//    private List<TargetAlias> aliases = new ArrayList<>();
//

    public Target(String name) {
        this.name = name;
    }

    @Builder
    public Target(String name, Long categoryId) {
        this.name = name;
        this.categoryId = categoryId;
    }


    public static Target of(String name) {
        return new Target(name);
    }

    public void updateName(String name) {
        this.name = name;
    }

//    public void replaceAliases(List<TargetAlias> newAliases) {
//        this.aliases.clear();
//        if (newAliases == null) {
//            return;
//        }
//
//        for (TargetAlias alias : newAliases) {
//            addAlias(alias);
//        }
//    }

//    public void addAlias(TargetAlias alias) {
//        alias.setTarget(this);
//        this.aliases.add(alias);
//    }


}
