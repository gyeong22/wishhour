package com.star.wishhourbe.country.dto;

/**
 * client-context 전용 최소 응답 DTO다.
 *
 * <p>이 엔드포인트의 목적은 상세 국가 정보를 전부 주는 것이 아니라,
 * "지금 어떤 나라로 해석됐는지"를 화면에서 아주 가볍게 확인하는 것이다.</p>
 *
 * <p>그래서 현재는 한글 국가명 하나만 내려준다.</p>
 *
 * <pre>{@code
 * {
 *   "countryName": "대한민국"
 * }
 * }</pre>
 */
public record CountryClientContextResponse(
        String countryName
) {
}
