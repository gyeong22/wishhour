package com.star.wishhourbe.countrymvp.controller;

import com.star.wishhourbe.countrymvp.dto.ClientContextResponse;
import com.star.wishhourbe.countrymvp.dto.CreateWishRequest;
import com.star.wishhourbe.countrymvp.dto.CreateWishResponse;
import com.star.wishhourbe.countrymvp.dto.TopTargetsResponse;
import com.star.wishhourbe.countrymvp.service.WishCountryMvpService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

/**
 * 국가 + 카테고리 TOP 대상 MVP API.
 * 국가는 항상 BE가 클라이언트 IP를 기준으로 결정한다.
 */
@RestController
@RequestMapping("/api/v1/country-mvp")
public class CountryMvpController {

    private final WishCountryMvpService service;

    public CountryMvpController(WishCountryMvpService service) {
        this.service = service;
    }

    @GetMapping("/client-context")
    public ClientContextResponse clientContext(HttpServletRequest request) {
        return service.getClientContext(request);
    }

    @PostMapping("/wishes")
    public CreateWishResponse createWish(
            @Valid @RequestBody CreateWishRequest request,
            HttpServletRequest servletRequest
    ) {
        return service.createWish(request, servletRequest);
    }

    @GetMapping("/top-targets")
    public TopTargetsResponse topTargets(
            @RequestParam long countryId,
            @RequestParam String categoryCode,
            @RequestParam(defaultValue = "3") int limit
    ) {
        return service.getTopTargets(countryId, categoryCode, limit);
    }
}
