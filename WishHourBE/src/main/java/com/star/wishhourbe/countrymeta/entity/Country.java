package com.star.wishhourbe.countrymeta.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "country")
public class Country {

    @Id
    @Column(name = "country_id")
    private Long countryId;

    @Column(name = "country_name", nullable = false, length = 100)
    private String countryName;

    @Column(name = "country_name_ko", length = 120)
    private String countryNameKo;

    @Column(name = "iso2", nullable = false, length = 2)
    private String iso2;

    @Column(name = "continent", nullable = false, length = 50)
    private String continent;

    protected Country() {
    }

    public Long getCountryId() {
        return countryId;
    }

    public String getCountryName() {
        return countryName;
    }

    public String getCountryNameKo() {
        return countryNameKo;
    }

    public String getIso2() {
        return iso2;
    }

    public String getContinent() {
        return continent;
    }
}
