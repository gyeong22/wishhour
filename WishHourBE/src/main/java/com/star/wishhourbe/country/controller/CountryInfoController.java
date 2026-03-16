package com.star.wishhourbe.country.controller;

import com.star.wishhourbe.country.dto.CountryInfoResponse;
import com.star.wishhourbe.country.service.CountryInfoService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CountryInfoController {

    private final CountryInfoService countryInfoService;

    public CountryInfoController(CountryInfoService countryInfoService) {
        this.countryInfoService = countryInfoService;
    }

    /**
     * FE/개발 검증용 최소 국가 조회 엔드포인트.
     *
     * <p>이 API는 아래 흐름 하나만 독립적으로 확인하기 위해 남겨둔다.</p>
     *
     * <p>{@code CF-IPCountry -> country.country_code 조회 -> 한국 fallback}</p>
     *
     * <p>랭킹/통계 기능과 분리해 두어야 country 테이블 조회 자체가 맞는지
     * Redis 랭킹 흐름과 섞이지 않고 확인할 수 있다.</p>
     */
    @GetMapping("/country")
    public CountryInfoResponse country(HttpServletRequest request) {
        return countryInfoService.resolve(request);
    }
}
