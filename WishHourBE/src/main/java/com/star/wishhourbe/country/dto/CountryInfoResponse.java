package com.star.wishhourbe.country.dto;

public record CountryInfoResponse(
        // countryCode는 과거 iso2라고 부르던 2자리 국가코드다. 예: KR, RU, US
        String countryCode,
        String countryName,
        String continent,
        boolean unknown
) {

    public static CountryInfoResponse fallbackToKorea() {
        return new CountryInfoResponse("KR", "대한민국", "아시아", true);
    }
}
