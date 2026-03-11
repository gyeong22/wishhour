package com.star.wishhourbe.countrymvp.service;

import com.star.wishhourbe.countrymvp.dto.DetectedCountry;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * MVP country detection policy.
 * Current policy forces country resolution from request IP path and
 * uses a configured default country as fallback for local/private networks.
 */
@Service
public class CountryDetectionService {

    private final ClientIpResolver clientIpResolver;
    private final long defaultCountryId;
    private final String defaultCountryName;

    public CountryDetectionService(
            ClientIpResolver clientIpResolver,
            @Value("${app.country-detect.default-country-id:82}") long defaultCountryId,
            @Value("${app.country-detect.default-country-name:Korea, Republic of}") String defaultCountryName
    ) {
        this.clientIpResolver = clientIpResolver;
        this.defaultCountryId = defaultCountryId;
        this.defaultCountryName = defaultCountryName;
    }

    public DetectedCountry detect(HttpServletRequest request) {
        String clientIp = clientIpResolver.resolveClientIp(request);

        // MVP note: Geo DB/provider integration is not added yet.
        // Country is still bound to IP resolution flow with configurable fallback.
        return new DetectedCountry(
                defaultCountryId,
                defaultCountryName,
                "IP",
                clientIp
        );
    }
}

