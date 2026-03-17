package com.star.wishhourbe.countryapi.service;

import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.country.repository.CountryRepository;
import com.star.wishhourbe.countryapi.dto.DetectedCountry;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Locale;
import java.util.Set;

/**
 * country-context API와 country 통계 API가 함께 쓰는 공통 국가 판별 정책이다.
 *
 * <p>즉, "이 요청은 어떤 country row에 속하는가?"를 최종적으로 결정하는 곳이 여기다.</p>
 *
 * <p>랭킹/통계 코드는 이 결과를 사용만 하고, 국가 판별 로직을 다시 구현하지 않는다.</p>
 *
 * <p>판단 순서는 아래와 같다.</p>
 *
 * <p>1. {@code CF-IPCountry}를 읽는다.</p>
 * <p>2. DB와 비교 가능한 2자리 코드 형식으로 정규화한다.</p>
 * <p>3. {@code XX}, {@code T1} 같은 special unknown 값은 제외한다.</p>
 * <p>4. {@code country.country_code}로 DB를 조회한다.</p>
 * <p>5. 조회에 실패하면 설정된 한국 기본 row로 fallback 한다.</p>
 */
@Service
public class CountryDetectionService {

    private static final String HEADER_CF_IP_COUNTRY = "CF-IPCountry";
    private static final Set<String> UNKNOWN_CODES = Set.of("XX", "T1");

    private final ClientIpResolver clientIpResolver;
    private final CountryRepository countryRepository;
    private final long defaultCountryId;
    private final String defaultCountryName;
    private final String defaultCountryCode;

    public CountryDetectionService(
            ClientIpResolver clientIpResolver,
            CountryRepository countryRepository,
            @Value("${app.country-detect.default-country-id:410}") long defaultCountryId,
            @Value("${app.country-detect.default-country-name:대한민국}") String defaultCountryName,
            @Value("${app.country-detect.default-country-code:KR}") String defaultCountryCode
    ) {
        this.clientIpResolver = clientIpResolver;
        this.countryRepository = countryRepository;
        this.defaultCountryId = defaultCountryId;
        this.defaultCountryName = defaultCountryName;
        this.defaultCountryCode = defaultCountryCode;
    }

    /**
     * 현재 요청을 기준으로 DetectedCountry 스냅샷을 만든다.
     *
     * <p>반환 객체에는 아래 정보가 함께 들어간다.</p>
     *
     * <p>- 숫자 country PK: 410 / 643 / 840 ...</p>
     * <p>- 2자리 국가코드: KR / RU / US ...</p>
     * <p>- DB 기준 한글 국가명</p>
     * <p>- 값의 출처: {@code CF-IPCountry} 또는 {@code DEFAULT}</p>
     * <p>- 진단용 client IP</p>
     */
    public DetectedCountry detect(HttpServletRequest request) {
        String clientIp = clientIpResolver.resolveClientIp(request);
        String countryCode = normalizeCountryCode(request.getHeader(HEADER_CF_IP_COUNTRY));
        if (countryCode != null && !UNKNOWN_CODES.contains(countryCode)) {
            return countryRepository.findByCountryCode(countryCode)
                    .map(country -> toDetectedCountry(country, "CF-IPCountry", clientIp))
                    .orElseGet(() -> fallbackCountry(clientIp));
        }
        return fallbackCountry(clientIp);
    }

    /**
     * 요청 기반 국가 판별이 어려울 때 설정된 한국 row로 fallback 한다.
     *
     * <p>이렇게 하면 로컬/개발/private-network 환경에서도 API 응답은 유지되며,
     * 동시에 source를 {@code DEFAULT}로 남겨 fallback 상황을 구분할 수 있다.</p>
     */
    private DetectedCountry fallbackCountry(String clientIp) {
        return countryRepository.findByCountryCode(defaultCountryCode)
                .map(country -> toDetectedCountry(country, "DEFAULT", clientIp))
                .orElseGet(() -> new DetectedCountry(
                        defaultCountryId,
                        defaultCountryName,
                        defaultCountryCode,
                        "DEFAULT",
                        clientIp
                ));
    }

    /**
     * country DB row 하나를 country/stat 공통 전달 객체로 바꾼다.
     */
    private DetectedCountry toDetectedCountry(Country country, String source, String clientIp) {
        String countryName = StringUtils.hasText(country.getCountryName()) ? country.getCountryName() : defaultCountryName;
        String countryCode = StringUtils.hasText(country.getCountryCode()) ? country.getCountryCode() : defaultCountryCode;
        return new DetectedCountry(country.getId(), countryName, countryCode, source, clientIp);
    }

    /**
     * 원본 헤더 문자열을 DB에 저장된 2자리 국가코드 형식으로 정규화한다.
     */
    private String normalizeCountryCode(String rawCode) {
        if (!StringUtils.hasText(rawCode)) {
            return null;
        }
        String code = rawCode.trim().toUpperCase(Locale.ROOT);
        if (!code.matches("^[A-Z0-9]{2}$")) {
            return null;
        }
        return code;
    }
}

