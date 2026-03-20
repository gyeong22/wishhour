package com.star.wishhourbe.common.util;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

@Component
public class GeoUtils {

    public String getCountryCode(HttpServletRequest request) {
        String country = request.getHeader("CF-IPCountry");
        if (country == null || country.isBlank()) {
            return "KR"; // 나라가 null인 경우 디폴트를 KR로
        }
        return country;
    }
}
