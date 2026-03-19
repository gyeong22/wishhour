package com.star.wishhourbe.country.controller;

import com.star.wishhourbe.common.util.GeoUtils;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/example")
public class ExampleController {

    private final GeoUtils geoUtils;

    public ExampleController(GeoUtils geoUtils) {
        this.geoUtils = geoUtils;
    }

    @GetMapping
    public String example(HttpServletRequest request) {
        // 나라 코드를 가져와서
        String country = geoUtils.getCountryCode(request);

        // 한국이면 한국어 서비스
        if ("KR".equals(country)) {
            return "Korean content";
        }
        // 아닌 경우 글로벌(영어) 서비스
        return "Global content";
    }
}
