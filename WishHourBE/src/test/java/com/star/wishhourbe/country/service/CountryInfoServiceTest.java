package com.star.wishhourbe.country.service;

import com.star.wishhourbe.country.dto.CountryIdResponse;
import com.star.wishhourbe.country.dto.CountryInfoResponse;
import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.country.repository.CountryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CountryInfoServiceTest {

    private static final long KOREA_ID = 410L;
    private static final long US_ID = 840L;
    private static final String DEFAULT_COUNTRY_NAME = "South Korea";
    private static final String DEFAULT_CONTINENT = "Asia";

    @Mock
    private CountryRepository countryRepository;

    private CountryInfoService countryInfoService;

    @BeforeEach
    void setUp() {
        countryInfoService = new CountryInfoService(
                countryRepository,
                KOREA_ID,
                DEFAULT_COUNTRY_NAME,
                DEFAULT_CONTINENT,
                "KR"
        );
    }

    @Test
    void resolvesKrFromCfIpCountryHeader() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "kr");

        Country korea = country(KOREA_ID, "KR", "South Korea", "Asia");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(korea));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryId()).isEqualTo(KOREA_ID);
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("South Korea");
        assertThat(response.continent()).isEqualTo("Asia");
    }

    @Test
    void resolvesUsFromCfIpCountryHeader() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "US");

        Country unitedStates = country(US_ID, "US", "United States", "North America");
        when(countryRepository.findByCountryCode("US")).thenReturn(Optional.of(unitedStates));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryId()).isEqualTo(US_ID);
        assertThat(response.countryCode()).isEqualTo("US");
        assertThat(response.countryName()).isEqualTo("United States");
        assertThat(response.continent()).isEqualTo("North America");
    }

    @Test
    void fallsBackToKoreaWhenHeaderIsXx() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "XX");

        Country korea = country(KOREA_ID, "KR", "South Korea", "Asia");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(korea));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryId()).isEqualTo(KOREA_ID);
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("South Korea");
        assertThat(response.continent()).isEqualTo("Asia");
        verify(countryRepository).findByCountryCode("KR");
    }

    @Test
    void fallsBackToKoreaWhenHeaderIsT1() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "T1");

        Country korea = country(KOREA_ID, "KR", "South Korea", "Asia");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(korea));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryId()).isEqualTo(KOREA_ID);
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("South Korea");
        assertThat(response.continent()).isEqualTo("Asia");
        verify(countryRepository).findByCountryCode("KR");
    }

    @Test
    void fallsBackToKoreaWhenHeaderMissing() {
        MockHttpServletRequest request = new MockHttpServletRequest();

        Country korea = country(KOREA_ID, "KR", "South Korea", "Asia");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(korea));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryId()).isEqualTo(KOREA_ID);
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("South Korea");
        assertThat(response.continent()).isEqualTo("Asia");
        verify(countryRepository).findByCountryCode("KR");
    }

    @Test
    void resolvesCountryIdFromCountryCode() {
        Country korea = country(KOREA_ID, "KR", "South Korea", "Asia");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(korea));

        CountryIdResponse response = countryInfoService.resolveCountryId("kr");

        assertThat(response.countryId()).isEqualTo(KOREA_ID);
    }

    @Test
    void fallsBackToKoreaCountryIdWhenCountryCodeMissing() {
        Country korea = country(KOREA_ID, "KR", "South Korea", "Asia");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(korea));

        CountryIdResponse response = countryInfoService.resolveCountryId("");

        assertThat(response.countryId()).isEqualTo(KOREA_ID);
        verify(countryRepository).findByCountryCode("KR");
    }

    private Country country(long countryId, String countryCode, String countryName, String continent) {
        Country country = new Country();
        ReflectionTestUtils.setField(country, "id", countryId);
        ReflectionTestUtils.setField(country, "countryCode", countryCode);
        ReflectionTestUtils.setField(country, "countryName", countryName);
        ReflectionTestUtils.setField(country, "continent", continent);
        return country;
    }
}
