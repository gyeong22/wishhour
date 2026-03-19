package com.star.wishhourbe.country.dto;

/**
 * 국가코드를 숫자 PK로 변환할 때 사용하는 최소 응답 DTO다.
 *
 * <p>현재 사용자 의도는 이미 다른 쪽에서 {@code KR}, {@code US} 같은
 * 2자리 국가코드를 확보한 뒤, 백엔드가 DB 기준 숫자 PK만 돌려주는 것이다.</p>
 *
 * <p>즉 이 DTO는 {@code country_code -> country_id} 변환 결과만 담는다.</p>
 *
 * <pre>{@code
 * {
 *   "countryId": 410
 * }
 * }</pre>
 */
public record CountryIdResponse(
        long countryId
) {
}
