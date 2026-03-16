package com.star.wishhourbe.country.controller;

import com.star.wishhourbe.country.dto.CountryMetaResponse;
import com.star.wishhourbe.country.service.CountryMetaService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/meta")
public class CountryMetaController {

    private final CountryMetaService countryMetaService;

    public CountryMetaController(CountryMetaService countryMetaService) {
        this.countryMetaService = countryMetaService;
    }

    @GetMapping("/country")
    public CountryMetaResponse country(HttpServletRequest request) {
        return countryMetaService.resolve(request);
    }
}
