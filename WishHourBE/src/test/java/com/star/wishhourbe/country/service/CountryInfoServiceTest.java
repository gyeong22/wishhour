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

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CountryInfoServiceTest {

    @Mock
    private CountryRepository countryRepository;

    private CountryInfoService countryInfoService;

    @BeforeEach
    void setUp() {
        countryInfoService = new CountryInfoService(
                countryRepository,
                410L,
                "대한민국",
                "아시아",
                "KR"
        );
    }

    @Test
    void resolvesKrFromCfIpCountryHeader() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "kr");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(mockCountry(410L, "KR", "대한민국", "아시아")));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryId()).isEqualTo(410L);
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("대한민국");
        assertThat(response.continent()).isEqualTo("아시아");
    }

    @Test
    void resolvesUsFromCfIpCountryHeader() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "US");
        when(countryRepository.findByCountryCode("US")).thenReturn(Optional.of(mockCountry(840L, "US", "미합중국", "북아메리카")));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryId()).isEqualTo(840L);
        assertThat(response.countryCode()).isEqualTo("US");
        assertThat(response.countryName()).isIn("미합중국", "미국");
        assertThat(response.continent()).isEqualTo("북아메리카");
    }

    @Test
    void fallsBackToKoreaWhenHeaderIsXx() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "XX");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(mockCountry(410L, "KR", "대한민국", "아시아")));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryId()).isEqualTo(410L);
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("대한민국");
        assertThat(response.continent()).isEqualTo("아시아");
        verify(countryRepository).findByCountryCode("KR");
    }

    @Test
    void fallsBackToKoreaWhenHeaderIsT1() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "T1");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(mockCountry(410L, "KR", "대한민국", "아시아")));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryId()).isEqualTo(410L);
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("대한민국");
        assertThat(response.continent()).isEqualTo("아시아");
        verify(countryRepository).findByCountryCode("KR");
    }

    @Test
    void fallsBackToKoreaWhenHeaderMissing() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(mockCountry(410L, "KR", "대한민국", "아시아")));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryId()).isEqualTo(410L);
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("대한민국");
        assertThat(response.continent()).isEqualTo("아시아");
        verify(countryRepository).findByCountryCode("KR");
    }

    @Test
    void resolvesCountryIdFromCountryCode() {
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(mockCountry(410L, "KR", "대한민국", "아시아")));

        CountryIdResponse response = countryInfoService.resolveCountryId("kr");

        assertThat(response.countryId()).isEqualTo(410L);
    }

    @Test
    void fallsBackToKoreaCountryIdWhenCountryCodeMissing() {
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(mockCountry(410L, "KR", "대한민국", "아시아")));

        CountryIdResponse response = countryInfoService.resolveCountryId("");

        assertThat(response.countryId()).isEqualTo(410L);
        verify(countryRepository).findByCountryCode("KR");
    }

    private Country mockCountry(long countryId, String countryCode, String countryName, String continent) {
        Country country = mock(Country.class);
        when(country.getId()).thenReturn(countryId);
        when(country.getCountryCode()).thenReturn(countryCode);
        when(country.getCountryName()).thenReturn(countryName);
        when(country.getContinent()).thenReturn(continent);
        return country;
    }
}
