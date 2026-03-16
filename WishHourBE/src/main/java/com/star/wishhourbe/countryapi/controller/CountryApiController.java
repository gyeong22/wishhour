package com.star.wishhourbe.countryapi.controller;

import com.star.wishhourbe.countryapi.dto.ClientContextResponse;
import com.star.wishhourbe.countryapi.service.CountryContextService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

/**
 * country-context 전용 API.
 *
 * <p>country-mvp 브랜치에서는 {@code countryapi}의 책임을 하나로 줄였다.</p>
 *
 * <p>즉, 이 컨트롤러는 "현재 요청이 어떤 나라로 해석됐는가"만 내려준다.</p>
 *
 * <p>랭킹/통계 관련 API는 국가 식별 자체가 아니라 집계 기능이므로
 * {@code stats} 패키지로 이동했다.</p>
 */
@RestController
@RequestMapping("/api/v1/country-api")
public class CountryApiController {

    private final CountryContextService countryContextService;

    public CountryApiController(CountryContextService countryContextService) {
        this.countryContextService = countryContextService;
    }

    /**
     * BE가 현재 요청에 대해 해석한 국가 컨텍스트를 그대로 반환한다.
     *
     * <p>FE는 페이지 진입 시 이 API를 한 번 호출해서 아래 정보를 함께 받을 수 있다.</p>
     *
     * <p>- 숫자 country PK: 410 / 643 / 840 ...</p>
     * <p>- 2자리 국가코드: KR / RU / US ...</p>
     * <p>- DB 기준 한글 국가명</p>
     * <p>- 값의 출처: CF-IPCountry인지, 기본 fallback인지</p>
     * <p>- 디버깅용 client IP</p>
     */
    @GetMapping("/client-context")
    public ClientContextResponse clientContext(HttpServletRequest request) {
        return countryContextService.getClientContext(request);
    }
}
