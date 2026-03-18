package com.star.wishhourbe.category.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "category")
@AttributeOverride(name = "id", column = @Column(name = "category_id"))
@Getter
@NoArgsConstructor
public class Category extends BaseEntity {

    @Column(name = "category_name", nullable = false)
    private String name;

    public Category(String name) {
        this.name = name;
    }

    public static Category of(String name) {
        return new Category(name);
    }

    public void updateName(String name) {
        this.name = name;
    }
}