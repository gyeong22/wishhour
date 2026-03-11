package com.star.wishhourbe.countrymeta.dto;

public record CountryMetaResponse(
        String iso2,
        String nameKo,
        String continentKo,
        boolean unknown
) {

    public static CountryMetaResponse unknownResponse() {
        return new CountryMetaResponse(null, "알 수 없음", "알 수 없음", true);
    }
}
