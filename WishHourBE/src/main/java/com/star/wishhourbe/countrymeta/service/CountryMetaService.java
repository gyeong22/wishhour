package com.star.wishhourbe.countrymeta.service;

import com.star.wishhourbe.countrymeta.dto.CountryMetaResponse;
import com.star.wishhourbe.countrymeta.entity.Country;
import com.star.wishhourbe.countrymeta.repository.CountryRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Locale;
import java.util.Set;

@Service
public class CountryMetaService {

    private static final String HEADER_CF_IP_COUNTRY = "CF-IPCountry";
    private static final Set<String> UNKNOWN_CODES = Set.of("XX", "T1");

    private final CountryRepository countryRepository;

    public CountryMetaService(CountryRepository countryRepository) {
        this.countryRepository = countryRepository;
    }

    public CountryMetaResponse resolve(HttpServletRequest request) {
        String iso2 = normalizeIso2(request.getHeader(HEADER_CF_IP_COUNTRY));
        if (iso2 == null || UNKNOWN_CODES.contains(iso2)) {
            return CountryMetaResponse.unknownResponse();
        }

        return countryRepository.findByIso2(iso2)
                .map(this::toResponse)
                .orElseGet(CountryMetaResponse::unknownResponse);
    }

    private CountryMetaResponse toResponse(Country country) {
        String nameKo = StringUtils.hasText(country.getCountryNameKo()) ? country.getCountryNameKo() : "알 수 없음";
        String continentKo = StringUtils.hasText(country.getContinent()) ? country.getContinent() : "알 수 없음";
        return new CountryMetaResponse(country.getIso2(), nameKo, continentKo, false);
    }

    private String normalizeIso2(String rawCode) {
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
