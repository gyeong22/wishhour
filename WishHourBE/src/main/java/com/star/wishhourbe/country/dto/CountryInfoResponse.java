package com.star.wishhourbe.country.dto;

/**
 * 프론트에 내려주는 최종 국가 응답 DTO다.
 *
 * <p>현재 나라 관련 기능은 이 DTO 하나로 거의 설명된다.</p>
 *
 * <p>이 DTO는 DB {@code country} 테이블의 핵심 4개 컬럼을 그대로 프론트 친화적으로 노출한다.</p>
 *
 * <p>매핑 관계:</p>
 * <p>- {@code countryId} <- {@code country.country_id}</p>
 * <p>- {@code countryName} <- {@code country.country_name}</p>
 * <p>- {@code continent} <- {@code country.continent}</p>
 * <p>- {@code countryCode} <- {@code country.country_code}</p>
 *
 * <p>응답 예시:</p>
 *
 * <pre>{@code
 * {
 *   "countryId": 410,
 *   "countryName": "대한민국",
 *   "continent": "아시아",
 *   "countryCode": "KR"
 * }
 * }</pre>
 *
 * <p>즉 이 DTO를 보면 지금 시스템이 나라를 어떤 기준으로 보여주려는지 바로 알 수 있다.</p>
 */
public record CountryInfoResponse(
        long countryId,
        String countryName,
        String continent,
        String countryCode
) {
}
