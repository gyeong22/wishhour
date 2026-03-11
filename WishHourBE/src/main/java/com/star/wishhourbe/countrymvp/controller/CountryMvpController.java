package com.star.wishhourbe.countrymvp.controller;

import com.star.wishhourbe.countrymvp.dto.ClientContextResponse;
import com.star.wishhourbe.countrymvp.dto.CreateWishRequest;
import com.star.wishhourbe.countrymvp.dto.CreateWishResponse;
import com.star.wishhourbe.countrymvp.dto.DbTableCountsResponse;
import com.star.wishhourbe.countrymvp.dto.DbTopTargetsResponse;
import com.star.wishhourbe.countrymvp.dto.TopTargetsResponse;
import com.star.wishhourbe.countrymvp.service.CountryMvpDbQueryService;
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
    private final CountryMvpDbQueryService dbQueryService;

    public CountryMvpController(WishCountryMvpService service, CountryMvpDbQueryService dbQueryService) {
        this.service = service;
        this.dbQueryService = dbQueryService;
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

    /**
     * DB seed 반영 확인용 테이블 카운트.
     */
    @GetMapping("/db/counts")
    public DbTableCountsResponse dbCounts() {
        return dbQueryService.getTableCounts();
    }

    /**
     * DB 직접 조회 TOP 랭킹(검증용).
     */
    @GetMapping("/db/top-targets")
    public DbTopTargetsResponse dbTopTargets(
            @RequestParam long countryId,
            @RequestParam String categoryCode,
            @RequestParam(defaultValue = "3") int limit
    ) {
        return dbQueryService.getTopTargets(countryId, categoryCode, limit);
    }
}
