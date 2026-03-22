package com.star.wishhourbe.country.controller;

import com.star.wishhourbe.country.dto.CountryIdResponse;
import com.star.wishhourbe.country.dto.CountryInfoResponse;
import com.star.wishhourbe.country.service.CountryInfoService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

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
 *
 * <p>즉 실제 데이터 변환은 아래처럼 서비스에서 일어난다.</p>
 *
 * <p>1. 컨트롤러가 입력값(헤더 또는 countryCode 파라미터)을 받는다.</p>
 * <p>2. {@link CountryInfoService} 로 전달한다.</p>
 * <p>3. 서비스가 {@code country.country_code}로 DB를 조회한다.</p>
 * <p>4. 서비스가 필요한 DTO 형태로 바꿔서 컨트롤러에 돌려준다.</p>
 * <p>5. 컨트롤러는 그 DTO를 HTTP JSON 응답으로 반환한다.</p>
 */
@RestController
@RequestMapping("/api/v1/country")
public class CountryInfoController {

    /**
     * 실제 국가 판별과 응답 DTO 생성을 담당하는 서비스.
     */
    private final CountryInfoService countryInfoService;

    public CountryInfoController(CountryInfoService countryInfoService) {
        this.countryInfoService = countryInfoService;
    }

    /**
     * {@code GET /api/v1/country}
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
     *
     * <p>여기서도 컨트롤러는 헤더를 직접 해석하지 않고
     * 서비스의 {@link CountryInfoService#resolve(HttpServletRequest)} 를 호출한다.</p>
     */
    @GetMapping({"", "/"})
    public CountryInfoResponse country(HttpServletRequest request) {
        return countryInfoService.resolve(request);
    }

    /**
     * {@code GET /api/v1/country/country_id?countryCode=KR}
     *
     * <p>이 엔드포인트는 Cloudflare 헤더를 직접 읽는 API가 아니다.</p>
     *
     * <p>현재 가정은 다른 레이어 또는 다른 서버가 이미 나라코드
     * ({@code KR}, {@code US}, {@code JP} 등)를 뽑아서 이 API로 넘겨준다는 것이다.</p>
     *
     * <p>그러면 이 API는 그 코드를 DB {@code country.country_code}와 매핑해서
     * 숫자 PK인 {@code country_id}만 반환한다.</p>
     *
     * <p>예를 들면:</p>
     * <p>- {@code countryCode=KR} -> DB의 대한민국 row 조회 -> {@code countryId=410}</p>
     * <p>- {@code countryCode=US} -> DB의 미국 row 조회 -> {@code countryId=840}</p>
     *
     * <p>여기서도 실제 변환은 컨트롤러가 하지 않고
     * 서비스의 {@link CountryInfoService#resolveCountryId(String)} 가 담당한다.</p>
     */
    @GetMapping("/country_id")
    public CountryIdResponse countryId(@RequestParam("countryCode") String countryCode) {
        return countryInfoService.resolveCountryId(countryCode);
    }

    @GetMapping("/list")
    public List<CountryInfoResponse> countries() {
        // kjs: stats FE에서 국가 라벨 매핑용으로 쓰는 국가 메타 목록 API
        return countryInfoService.getCountries();
    }

    @GetMapping("/{countryId}")
    public CountryInfoResponse countryById(@PathVariable Long countryId) {
        // kjs: stats FE에서 국가 단건 라벨 확인에 쓰는 메타 API
        return countryInfoService.getCountry(countryId);
    }
}
