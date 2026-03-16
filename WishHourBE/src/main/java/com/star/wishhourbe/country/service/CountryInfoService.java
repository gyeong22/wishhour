package com.star.wishhourbe.country.service;

import com.star.wishhourbe.country.dto.CountryInfoResponse;
import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.country.repository.CountryRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Locale;
import java.util.Set;

@Service
public class CountryInfoService {

    private static final String HEADER_CF_IP_COUNTRY = "CF-IPCountry";
    private static final Set<String> UNKNOWN_CODES = Set.of("XX", "T1");

    private final CountryRepository countryRepository;

    public CountryInfoService(CountryRepository countryRepository) {
        this.countryRepository = countryRepository;
    }

    /**
     * seed가 들어간 country 테이블을 기준으로 현재 요청의 국가 정보를 해석한다.
     *
     * <p>판단 순서는 아래와 같다.</p>
     *
     * <p>1. {@code CF-IPCountry} 헤더를 읽는다.</p>
     * <p>2. DB와 비교 가능한 2자리 국가코드 형식(KR / RU / US 등)으로 정규화한다.</p>
     * <p>3. {@code XX}, {@code T1} 같은 특수 unknown 코드는 신뢰하지 않는다.</p>
     * <p>4. {@code country.country_code}로 DB row를 찾는다.</p>
     * <p>5. 헤더가 없거나 형식이 틀리거나 DB에 없으면 한국 fallback을 반환하고 {@code unknown=true}를 남긴다.</p>
     */
    public CountryInfoResponse resolve(HttpServletRequest request) {
        String countryCode = normalizeCountryCode(request.getHeader(HEADER_CF_IP_COUNTRY));
        if (countryCode == null || UNKNOWN_CODES.contains(countryCode)) {
            return fallbackToKorea();
        }

        return countryRepository.findByCountryCode(countryCode)
                .map(country -> toResponse(country, false))
                .orElseGet(this::fallbackToKorea);
    }

    /**
     * country DB row 하나를 FE 응답 형태로 바꾼다.
     *
     * <p>현재 매핑은 아래와 같다.</p>
     *
     * <p>DB {@code country_code} -> API {@code countryCode}</p>
     * <p>DB {@code country_name} -> API {@code countryName}</p>
     * <p>DB {@code continent} -> API {@code continent}</p>
     */
    private CountryInfoResponse toResponse(Country country, boolean unknown) {
        String countryName = StringUtils.hasText(country.getCountryName()) ? country.getCountryName() : "대한민국";
        String continent = StringUtils.hasText(country.getContinent()) ? country.getContinent() : "아시아";
        return new CountryInfoResponse(country.getCountryCode(), countryName, continent, unknown);
    }

    /**
     * BE가 들어온 국가 헤더를 신뢰할 수 없을 때 사용하는 기본 응답이다.
     *
     * <p>현재 MVP에서는 FE가 항상 사용할 수 있는 값을 받도록 한국을 기본값으로 둔다.</p>
     *
     * <p>중요한 점은 {@code unknown=true}를 그대로 남긴다는 것이다.
     * 즉 이 값은 "확실하게 한국으로 판별됨"이 아니라 "한국으로 fallback 됨"을 뜻한다.</p>
     */
    private CountryInfoResponse fallbackToKorea() {
        // 헤더가 없거나 형식이 잘못됐거나 DB 매핑이 없더라도
        // 응답은 사용할 수 있어야 하므로 현재는 한국을 기본값으로 내려준다.
        // 단, 실제 판별 성공이 아니라 fallback임을 알리기 위해 unknown=true를 유지한다.
        return CountryInfoResponse.fallbackToKorea();
    }

    /**
     * 원본 헤더 문자열을 DB에 저장된 것과 같은 국가코드 형식으로 정규화한다.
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
