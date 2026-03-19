package com.star.wishhourbe.country.service;

import com.star.wishhourbe.country.dto.CountryClientContextResponse;
import com.star.wishhourbe.country.dto.CountryInfoResponse;
import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.country.repository.CountryRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Locale;
import java.util.Set;

/**
 * 나라 판별의 실제 핵심 로직이 들어 있는 서비스다.
 *
 * <p>현재 사용자가 의도한 흐름은 아래 한 줄이다.</p>
 *
 * <p>{@code CF-IPCountry -> country.country_code 매핑 -> 한글 국가 정보 반환}</p>
 *
 * <p>이 서비스는 바로 그 흐름을 코드로 구현한다.</p>
 *
 * <p>여기서 중요한 정책은 두 가지다.</p>
 * <p>1. 나라 판단 기준은 오직 DB {@code country} 테이블이다.</p>
 * <p>2. 헤더가 없거나 이상하면 한국 row로 fallback 한다.</p>
 *
 * <p>즉 예전 countryapi 안에 있던 랭킹/target/redis/통계는 이 서비스 관심사가 아니다.</p>
 * <p>오직 "현재 요청을 어느 나라로 볼 것인가"만 담당한다.</p>
 */
@Service
public class CountryInfoService {

    /**
     * Cloudflare가 내려주는 나라 헤더 이름.
     */
    private static final String HEADER_CF_IP_COUNTRY = "CF-IPCountry";

    /**
     * Cloudflare가 실제 국가를 특정하지 못했을 때 줄 수 있는 특수 코드들.
     *
     * <p>이 값들은 실제 나라 row로 신뢰하지 않고 fallback 대상으로 본다.</p>
     */
    private static final Set<String> UNKNOWN_CODES = Set.of("XX", "T1");

    /**
     * 실제 나라 row 조회를 담당하는 Repository.
     */
    private final CountryRepository countryRepository;

    /**
     * fallback 시 사용할 기본 나라 PK.
     *
     * <p>현재 기본값은 한국 row를 가리키는 410이다.</p>
     */
    private final long defaultCountryId;

    /**
     * fallback 시 사용할 기본 나라명.
     */
    private final String defaultCountryName;

    /**
     * fallback 시 사용할 기본 대륙명.
     */
    private final String defaultContinent;

    /**
     * fallback 시 사용할 기본 국가코드.
     */
    private final String defaultCountryCode;

    public CountryInfoService(
            CountryRepository countryRepository,
            @Value("${app.country-detect.default-country-id:410}") long defaultCountryId,
            @Value("${app.country-detect.default-country-name:대한민국}") String defaultCountryName,
            @Value("${app.country-detect.default-continent:아시아}") String defaultContinent,
            @Value("${app.country-detect.default-country-code:KR}") String defaultCountryCode
    ) {
        this.countryRepository = countryRepository;
        this.defaultCountryId = defaultCountryId;
        this.defaultCountryName = defaultCountryName;
        this.defaultContinent = defaultContinent;
        this.defaultCountryCode = defaultCountryCode;
    }

    /**
     * 현재 HTTP 요청을 최종 {@link CountryInfoResponse}로 변환한다.
     *
     * <p>이 메서드가 "입력 헤더 -> DB row -> 응답 JSON" 전체 흐름의 중심이다.</p>
     *
     * <p>판단 순서는 아래와 같다.</p>
     *
     * <p>1. {@code CF-IPCountry} 헤더를 읽는다.</p>
     * <p>2. DB와 비교 가능한 2자리 국가코드 형식(KR / RU / US 등)으로 정규화한다.</p>
     * <p>3. {@code XX}, {@code T1} 같은 특수 unknown 코드는 신뢰하지 않는다.</p>
     * <p>4. {@code country.country_code}로 DB row를 찾는다.</p>
     * <p>5. 헤더가 없거나 형식이 틀리거나 DB에 없으면 한국 fallback row를 반환한다.</p>
     *
     * <p>즉 프론트는 이 메서드 결과만 받으면,
     * 현재 요청이 어떤 나라로 해석됐는지 바로 사용할 수 있다.</p>
     */
    public CountryInfoResponse resolve(HttpServletRequest request) {
        // 1. Cloudflare 헤더를 읽어서 DB 조회 가능한 2자리 코드로 정규화한다.
        String countryCode = normalizeCountryCode(request.getHeader(HEADER_CF_IP_COUNTRY));

        // 2. 헤더가 없거나 unknown 특수 코드면 바로 한국 fallback으로 보낸다.
        if (countryCode == null || UNKNOWN_CODES.contains(countryCode)) {
            return fallbackToKorea();
        }

        // 3. 정상 코드면 country.country_code로 실제 row를 찾는다.
        //    찾으면 그 row를 응답으로 바꾸고, 못 찾으면 역시 한국 fallback을 사용한다.
        return countryRepository.findByCountryCode(countryCode)
                .map(this::toResponse)
                .orElseGet(this::fallbackToKorea);
    }

    /**
     * client-context 전용 최소 응답을 만든다.
     *
     * <p>현재 사용자 의도는 "IP/헤더 기준으로 지금 나라가 어디냐"를
     * 화면에서 바로 한글명으로만 확인하는 것이므로,
     * 상세 DTO 전체 대신 {@code countryName} 하나만 내려준다.</p>
     */
    public CountryClientContextResponse resolveClientContext(HttpServletRequest request) {
        CountryInfoResponse countryInfo = resolve(request);
        return new CountryClientContextResponse(countryInfo.countryName());
    }

    /**
     * DB 엔티티 하나를 프론트 응답 DTO 하나로 변환한다.
     *
     * <p>현재 매핑은 아래와 같다.</p>
     *
     * <p>DB {@code country_id} -> API {@code countryId}</p>
     * <p>DB {@code country_name} -> API {@code countryName}</p>
     * <p>DB {@code continent} -> API {@code continent}</p>
     * <p>DB {@code country_code} -> API {@code countryCode}</p>
     *
     * <p>만약 row 값 일부가 비어 있어도 프론트 응답은 항상 완성된 형태를 유지하도록
     * 기본 fallback 문자열을 적용한다.</p>
     */
    private CountryInfoResponse toResponse(Country country) {
        String countryName = StringUtils.hasText(country.getCountryName()) ? country.getCountryName() : defaultCountryName;
        String continent = StringUtils.hasText(country.getContinent()) ? country.getContinent() : defaultContinent;
        String countryCode = StringUtils.hasText(country.getCountryCode()) ? country.getCountryCode() : defaultCountryCode;
        return new CountryInfoResponse(country.getId(), countryName, continent, countryCode);
    }

    /**
     * BE가 들어온 국가 헤더를 신뢰할 수 없을 때 사용하는 기본 응답이다.
     *
     * <p>현재는 init.sql 기준 한국 row를 기본 응답으로 사용한다.</p>
     *
     * <p>먼저 DB에서 {@code KR} row를 찾으려고 시도하고,
     * 혹시 그 row조차 없으면 설정값으로 직접 응답을 만든다.</p>
     *
     * <p>즉 운영/로컬/테스트 환경 어디서든 최소한의 응답은 깨지지 않게 하려는 의도다.</p>
     */
    private CountryInfoResponse fallbackToKorea() {
        return countryRepository.findByCountryCode(defaultCountryCode)
                .map(this::toResponse)
                .orElseGet(() -> new CountryInfoResponse(
                        defaultCountryId,
                        defaultCountryName,
                        defaultContinent,
                        defaultCountryCode
                ));
    }

    /**
     * 원본 헤더 문자열을 DB 비교용 국가코드 형식으로 정규화한다.
     *
     * <p>규칙:</p>
     * <p>- null / blank 이면 null</p>
     * <p>- trim 후 대문자로 변환</p>
     * <p>- 2자리 영문/숫자 형식이 아니면 null</p>
     *
     * <p>예:</p>
     * <p>- {@code kr} -> {@code KR}</p>
     * <p>- {@code us} -> {@code US}</p>
     * <p>- {@code usa} -> null</p>
     * <p>- 빈 문자열 -> null</p>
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
