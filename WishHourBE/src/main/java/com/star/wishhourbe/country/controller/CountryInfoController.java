package com.star.wishhourbe.country.controller;

import com.star.wishhourbe.country.dto.CountryClientContextResponse;
import com.star.wishhourbe.country.dto.CountryInfoResponse;
import com.star.wishhourbe.country.service.CountryInfoService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 국가 조회 API의 HTTP 진입점이다.
 *
 * <p>현재 사용자가 의도한 기능은 매우 단순하다.</p>
 *
 * <p>1. Cloudflare가 넣어 준 {@code CF-IPCountry} 헤더를 읽는다.</p>
 * <p>2. 이 값을 DB {@code country.country_code}와 맞춘다.</p>
 * <p>3. 매칭된 나라 row의 한글명/대륙/PK/국가코드를 반환한다.</p>
 *
 * <p>즉 이 컨트롤러는 "나라를 판별해서 보여준다"는 책임만 가진다.</p>
 *
 * <p>중요한 점은 여기서 직접 판별 로직을 구현하지 않는다는 것이다.</p>
 * <p>컨트롤러는 요청을 받고 서비스로 넘기는 얇은 진입점 역할만 한다.</p>
 */
@RestController
@RequestMapping("/api")
public class CountryInfoController {

    /**
     * 실제 국가 판별과 응답 DTO 생성을 담당하는 서비스.
     */
    private final CountryInfoService countryInfoService;

    public CountryInfoController(CountryInfoService countryInfoService) {
        this.countryInfoService = countryInfoService;
    }

    /**
     * {@code GET /api/country}
     *
     * <p>이 엔드포인트는 현재 프로젝트에서 가장 직접적인 "나라 확인 API"다.</p>
     *
     * <p>입력:</p>
     * <p>- HTTP Header {@code CF-IPCountry}</p>
     *
     * <p>출력:</p>
     * <p>- {@code countryId}: DB PK ({@code country_id})</p>
     * <p>- {@code countryName}: 한글 국가명 ({@code country_name})</p>
     * <p>- {@code continent}: 한글 대륙명 ({@code continent})</p>
     * <p>- {@code countryCode}: 2자리 국가코드 ({@code country_code})</p>
     *
     * <p>즉 프론트는 이 응답 하나만 보면 "지금 어떤 나라로 해석됐는지"를 바로 알 수 있다.</p>
     */
    @GetMapping("/country")
    public CountryInfoResponse country(HttpServletRequest request) {
        return countryInfoService.resolve(request);
    }

    /**
     * {@code GET /api/country/client-context}
     *
     * <p>이 엔드포인트는 상세 정보를 다 주는 API가 아니라,
     * 현재 요청이 어느 나라로 해석됐는지만 아주 가볍게 보여주기 위한 용도다.</p>
     *
     * <p>그래서 응답도 현재는 한글 국가명 하나만 내려준다.</p>
     *
     * <p>참고로 "IP 변환"이라고 부르더라도 실제 기준은 현재 프로젝트 정책상
     * Cloudflare의 {@code CF-IPCountry} 헤더를 읽어서 DB와 매핑하는 흐름이다.</p>
     */
    @GetMapping("/country/client-context")
    public CountryClientContextResponse clientContext(HttpServletRequest request) {
        return countryInfoService.resolveClientContext(request);
    }
}
