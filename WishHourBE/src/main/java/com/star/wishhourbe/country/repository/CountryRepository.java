package com.star.wishhourbe.country.repository;

import com.star.wishhourbe.country.entity.Country;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * {@code country} 테이블 조회 전용 JPA Repository다.
 *
 * <p>현재 나라 기능에서 가장 중요한 조회는 PK 조회가 아니라 {@code country_code} 조회다.</p>
 * <p>왜냐하면 외부에서 들어오는 값이 숫자 PK가 아니라 2자리 국가코드이기 때문이다.</p>
 *
 * <p>즉 이 Repository의 핵심 역할은 아래 한 줄로 요약된다.</p>
 *
 * <p>{@code CF-IPCountry -> country_code -> country row}</p>
 * <p>{@code KR -> country_code -> country row}</p>
 */
@Repository
public interface CountryRepository extends JpaRepository<Country, Long> {

    /**
     * 2자리 국가코드로 나라 row를 찾는다.
     *
     * <p>예:</p>
     * <p>- {@code KR} -> 대한민국 row</p>
     * <p>- {@code US} -> 미국 row</p>
     * <p>- {@code RU} -> 러시아 row</p>
     *
     * <p>없으면 {@link Optional#empty()}를 반환하고,
     * 서비스 계층에서 한국 fallback 여부를 결정한다.</p>
     */
    Optional<Country> findByCountryCode(String countryCode);
}
