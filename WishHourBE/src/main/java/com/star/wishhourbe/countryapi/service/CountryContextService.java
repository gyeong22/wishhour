package com.star.wishhourbe.countryapi.service;

import com.star.wishhourbe.countryapi.dto.ClientContextResponse;
import com.star.wishhourbe.countryapi.dto.DetectedCountry;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;

/**
 * country-context 엔드포인트 전용 응용 서비스.
 *
 * <p>country-mvp 브랜치에서는 이 서비스를 의도적으로 작게 유지한다.</p>
 *
 * <p>즉, 이 서비스는 "현재 요청의 나라 정보"만 만들어 주고
 * 랭킹/통계 책임은 갖지 않는다.</p>
 */
@Service
public class CountryContextService {

    private final CountryDetectionService countryDetectionService;

    public CountryContextService(CountryDetectionService countryDetectionService) {
        this.countryDetectionService = countryDetectionService;
    }

    /**
     * 현재 요청에 대한 FE용 국가 컨텍스트 응답을 만든다.
     *
     * <p>화면에는 국가명만 주로 쓰더라도, 아래 값들을 같이 보내는 편이 안전하다.</p>
     *
     * <p>- countryId: 이후 통계/조인 기준</p>
     * <p>- countryCode: 프론트 분기와 디버깅 기준</p>
     * <p>- countrySource: fallback 여부 확인</p>
     */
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
}
