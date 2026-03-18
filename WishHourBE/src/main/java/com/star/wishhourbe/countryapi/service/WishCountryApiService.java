package com.star.wishhourbe.countryapi.service;

import com.star.wishhourbe.countryapi.dto.ClientContextResponse;
import com.star.wishhourbe.countryapi.dto.CreateWishRequest;
import com.star.wishhourbe.countryapi.dto.CreateWishResponse;
import com.star.wishhourbe.countryapi.dto.DetectedCountry;
import com.star.wishhourbe.countryapi.dto.TopTargetItem;
import com.star.wishhourbe.countryapi.dto.TopTargetsResponse;
import com.star.wishhourbe.countryapi.redis.CountryApiRedisKeys;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.*;

/**
 * Redis-only MVP service for:
 * - wish event capture with IP-based country resolution
 * - country/category top target ranking
 */
@Service
public class WishCountryApiService {

    private static final Set<String> ALLOWED_CATEGORY_CODES = Set.of(
            "PERSON",
            "ANIMAL",
            "PLANT_NATURE",
            "COUNTRY_REGION",
            "ORG_GROUP",
            "TEAM_SPORTS",
            "EARTH_ENV",
            "VIRTUAL_CHARACTER",
            "OBJECT_CONCEPT",
            "ETC"
    );

    private final StringRedisTemplate redis;
    private final CountryDetectionService countryDetectionService;

    public WishCountryApiService(
            StringRedisTemplate redis,
            CountryDetectionService countryDetectionService
    ) {
        this.redis = redis;
        this.countryDetectionService = countryDetectionService;
    }

    public ClientContextResponse getClientContext(HttpServletRequest request) {
        DetectedCountry detectedCountry = countryDetectionService.detect(request);
        return new ClientContextResponse(
                detectedCountry.countryId(),
                detectedCountry.countryName(),
                detectedCountry.countryCode(),
                detectedCountry.countrySource(),
                detectedCountry.clientIp(),
                OffsetDateTime.now()
        );
    }

    public CreateWishResponse createWish(CreateWishRequest request, HttpServletRequest servletRequest) {
        String categoryCode = normalizeCategoryCode(request.categoryCode());
        String displayName = normalizeDisplayName(request.targetName());
        String normalizedName = normalizeNameForLookup(displayName);

        DetectedCountry detectedCountry = countryDetectionService.detect(servletRequest);

        long targetId = resolveTargetId(displayName, normalizedName, categoryCode);
        String topKey = CountryApiRedisKeys.countryCategoryTopKey(detectedCountry.countryId(), categoryCode);

        Double newScore = redis.opsForZSet().incrementScore(topKey, String.valueOf(targetId), 1.0d);
        Long wishEventId = redis.opsForValue().increment(CountryApiRedisKeys.WISH_EVENT_SEQ);

        return new CreateWishResponse(
                wishEventId == null ? 0L : wishEventId,
                detectedCountry.countryId(),
                detectedCountry.countrySource(),
                detectedCountry.clientIp(),
                targetId,
                displayName,
                categoryCode,
                newScore == null ? 0.0d : newScore,
                OffsetDateTime.now()
        );
    }

    public TopTargetsResponse getTopTargets(long countryId, String categoryCodeInput, int limit) {
        int clampedLimit = Math.max(1, Math.min(limit, 50));
        String categoryCode = normalizeCategoryCode(categoryCodeInput);
        String topKey = CountryApiRedisKeys.countryCategoryTopKey(countryId, categoryCode);

        Set<ZSetOperations.TypedTuple<String>> tuples =
                redis.opsForZSet().reverseRangeWithScores(topKey, 0, clampedLimit - 1);

        if (tuples == null || tuples.isEmpty()) {
            return new TopTargetsResponse(countryId, categoryCode, clampedLimit, List.of());
        }

        List<TopTargetItem> items = new ArrayList<>();
        for (ZSetOperations.TypedTuple<String> tuple : tuples) {
            if (tuple.getValue() == null || tuple.getScore() == null) {
                continue;
            }

            long targetId = parseTargetId(tuple.getValue());
            Map<Object, Object> meta = redis.opsForHash().entries(CountryApiRedisKeys.targetMetaKey(targetId));
            String name = (String) meta.getOrDefault("name", "target-" + targetId);
            String categoryFromMeta = (String) meta.getOrDefault("categoryCode", categoryCode);

            items.add(new TopTargetItem(
                    targetId,
                    name,
                    categoryFromMeta,
                    tuple.getScore()
            ));
        }
        return new TopTargetsResponse(countryId, categoryCode, clampedLimit, items);
    }

    private long resolveTargetId(String displayName, String normalizedName, String categoryCode) {
        String lookupKey = CountryApiRedisKeys.targetLookupKey(categoryCode);
        Object existing = redis.opsForHash().get(lookupKey, normalizedName);
        if (existing != null) {
            return parseTargetId(existing.toString());
        }

        Long seq = redis.opsForValue().increment(CountryApiRedisKeys.TARGET_SEQ);
        if (seq == null) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "failed to allocate target id");
        }

        Boolean inserted = redis.opsForHash().putIfAbsent(lookupKey, normalizedName, String.valueOf(seq));
        if (Boolean.FALSE.equals(inserted)) {
            Object after = redis.opsForHash().get(lookupKey, normalizedName);
            if (after != null) {
                return parseTargetId(after.toString());
            }
        }

        Map<String, String> meta = new HashMap<>();
        meta.put("name", displayName);
        meta.put("categoryCode", categoryCode);
        meta.put("normalizedName", normalizedName);
        redis.opsForHash().putAll(CountryApiRedisKeys.targetMetaKey(seq), meta);
        return seq;
    }

    private long parseTargetId(String raw) {
        try {
            return Long.parseLong(raw);
        } catch (NumberFormatException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "invalid target id in redis");
        }
    }

    private String normalizeCategoryCode(String rawCategoryCode) {
        if (rawCategoryCode == null || rawCategoryCode.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "categoryCode is required");
        }
        String code = rawCategoryCode.trim().toUpperCase(Locale.ROOT);
        if (!ALLOWED_CATEGORY_CODES.contains(code)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "unsupported categoryCode: " + rawCategoryCode);
        }
        return code;
    }

    private String normalizeDisplayName(String rawTargetName) {
        if (rawTargetName == null || rawTargetName.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "targetName is required");
        }
        String name = rawTargetName.trim();
        if (name.length() > 255) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "targetName must be <= 255 chars");
        }
        return name;
    }

    private String normalizeNameForLookup(String displayName) {
        return displayName.trim().toLowerCase(Locale.ROOT);
    }
}

