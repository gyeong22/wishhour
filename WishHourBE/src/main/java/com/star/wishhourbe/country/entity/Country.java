package com.star.wishhourbe.country.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 국가(Country) 엔티티
 *
 * 소원 작성 시 사용자의 국가 정보를 나타냅니다.
 */
@Entity
@Table(name = "country")
@Getter
@NoArgsConstructor
public class Country extends BaseEntity {

    @Column(name = "country_name")
    private String countryName;

    @Column(name = "continent")
    private String continent;

    @Column(name = "country_code")
    private String countryCode;
}
