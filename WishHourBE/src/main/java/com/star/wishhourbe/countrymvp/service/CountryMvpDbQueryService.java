package com.star.wishhourbe.countrymvp.service;

import com.star.wishhourbe.countrymvp.dto.DbTableCountsResponse;
import com.star.wishhourbe.countrymvp.dto.DbTopTargetItem;
import com.star.wishhourbe.countrymvp.dto.DbTopTargetsResponse;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * DB direct query service for TEST schema/seed verification.
 */
@Service
public class CountryMvpDbQueryService {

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

    private final JdbcTemplate jdbcTemplate;

    public CountryMvpDbQueryService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public DbTableCountsResponse getTableCounts() {
        long countryCount = getCount("SELECT COUNT(*) FROM country");
        long targetCount = getCount("SELECT COUNT(*) FROM target");
        long wishCount = getCount("SELECT COUNT(*) FROM wish");
        long activeTargetWishCount = getCount(
                "SELECT COUNT(*) FROM wish WHERE status='ACTIVE' AND recipient_type='TARGET' AND recipient_target_id IS NOT NULL"
        );
        return new DbTableCountsResponse(countryCount, targetCount, wishCount, activeTargetWishCount);
    }

    public DbTopTargetsResponse getTopTargets(long countryId, String categoryCodeRaw, int limit) {
        String categoryCode = normalizeCategoryCode(categoryCodeRaw);
        int clampedLimit = Math.max(1, Math.min(limit, 50));

        String sql = """
                SELECT
                    t.target_id,
                    t.name,
                    t.category_code,
                    COUNT(*) AS wish_count
                FROM wish w
                JOIN target t
                  ON t.target_id = w.recipient_target_id
                WHERE w.status='ACTIVE'
                  AND w.recipient_type='TARGET'
                  AND w.recipient_target_id IS NOT NULL
                  AND w.country_id = ?
                  AND t.category_code = ?
                GROUP BY t.target_id, t.name, t.category_code
                ORDER BY wish_count DESC, t.target_id ASC
                LIMIT ?
                """;

        List<DbTopTargetItem> items = jdbcTemplate.query(
                sql,
                (rs, rowNum) -> new DbTopTargetItem(
                        rs.getLong("target_id"),
                        rs.getString("name"),
                        rs.getString("category_code"),
                        rs.getLong("wish_count")
                ),
                countryId, categoryCode, clampedLimit
        );

        return new DbTopTargetsResponse(countryId, categoryCode, clampedLimit, items);
    }

    private long getCount(String sql) {
        Long value = jdbcTemplate.queryForObject(sql, Long.class);
        return value == null ? 0L : value;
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
}

