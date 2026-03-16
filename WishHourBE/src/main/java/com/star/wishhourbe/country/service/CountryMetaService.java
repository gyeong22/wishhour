package com.star.wishhourbe.country.service;

import com.star.wishhourbe.country.dto.CountryMetaResponse;
import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.country.repository.CountryRepository;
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
        String countryCode = normalizeCountryCode(request.getHeader(HEADER_CF_IP_COUNTRY));
        if (countryCode == null || UNKNOWN_CODES.contains(countryCode)) {
            return CountryMetaResponse.unknownResponse();
        }

        return countryRepository.findByCountryCode(countryCode)
                .map(this::toResponse)
                .orElseGet(CountryMetaResponse::unknownResponse);
    }

    private CountryMetaResponse toResponse(Country country) {
        String nameKo = StringUtils.hasText(country.getCountryName()) ? country.getCountryName() : "알 수 없음";
        String continentKo = StringUtils.hasText(country.getContinent()) ? country.getContinent() : "알 수 없음";
        return new CountryMetaResponse(country.getCountryCode(), nameKo, continentKo, false);
    }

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
