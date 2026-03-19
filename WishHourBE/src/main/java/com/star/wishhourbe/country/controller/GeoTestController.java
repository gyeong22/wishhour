package com.star.wishhourbe.country.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
public class GeoTestController {

    @GetMapping("/country")
    public String country(HttpServletRequest request) {
        String country = request.getHeader("CF-IPCountry");
        return country != null ? country : "NO_COUNTRY";
    }
}
