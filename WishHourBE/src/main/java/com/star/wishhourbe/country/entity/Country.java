package com.star.wishhourbe.country.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * DB {@code country} 테이블과 매핑되는 JPA 엔티티다.
 *
 * <p>이번 구조 정리에서 가장 중요한 기준 테이블이 바로 이 엔티티가 가리키는 {@code country}다.</p>
 *
 * <p>프로젝트에서 나라를 해석할 때 더 이상 별도 통계용/임시용 구조를 보지 않고,
 * 이 테이블을 단일 진실 소스(single source of truth)로 사용한다.</p>
 *
 * <p>즉 Cloudflare의 {@code CF-IPCountry} 헤더가 {@code KR}라면,
 * 결국 이 엔티티의 {@code countryCode}가 {@code KR}인 row를 찾는 구조다.</p>
 *
 * <p>현재 핵심 컬럼은 아래 3개다.</p>
 * <p>- {@code country_name}: 프론트에 보여줄 한글 국가명</p>
 * <p>- {@code continent}: 프론트에 보여줄 한글 대륙명</p>
 * <p>- {@code country_code}: Cloudflare 헤더와 비교할 2자리 코드</p>
 *
 * <p>PK는 {@code BaseEntity.id}를 재사용하되, 실제 DB 컬럼명은 {@code country_id}다.</p>
 */
@Entity
@Table(name = "country")
@Getter
@NoArgsConstructor
@AttributeOverride(name = "id", column = @Column(name = "country_id"))
public class Country extends BaseEntity {

    /**
     * 프론트에 보여줄 한글 국가명.
     *
     * <p>예: 대한민국, 미국, 러시아</p>
     */
    @Column(name = "country_name", nullable = false, length = 100)
    private String countryName;

    /**
     * 프론트에 보여줄 한글 대륙명.
     *
     * <p>예: 아시아, 유럽, 북아메리카</p>
     */
    @Column(name = "continent", nullable = false, length = 50)
    private String continent;

    /**
     * Cloudflare의 {@code CF-IPCountry}와 직접 비교할 2자리 국가코드.
     *
     * <p>예: KR, US, RU</p>
     */
    @Column(name = "country_code", nullable = false, length = 2)
    private String countryCode;
}
