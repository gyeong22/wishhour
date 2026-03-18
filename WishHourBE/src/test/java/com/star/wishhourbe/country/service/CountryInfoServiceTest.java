package com.star.wishhourbe.country.service;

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
        countryInfoService = new CountryInfoService(countryRepository);
    }

    @Test
    void resolvesKrFromCfIpCountryHeader() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "kr");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(mockCountry("KR", "대한민국", "아시아")));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("대한민국");
        assertThat(response.continent()).isEqualTo("아시아");
        assertThat(response.unknown()).isFalse();
    }

    @Test
    void resolvesUsFromCfIpCountryHeader() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "US");
        when(countryRepository.findByCountryCode("US")).thenReturn(Optional.of(mockCountry("US", "미합중국", "북아메리카")));

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.countryCode()).isEqualTo("US");
        assertThat(response.countryName()).isIn("미합중국", "미국");
        assertThat(response.continent()).isEqualTo("북아메리카");
        assertThat(response.unknown()).isFalse();
    }

    @Test
    void returnsUnknownWhenHeaderIsXx() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "XX");

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.unknown()).isTrue();
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("대한민국");
        assertThat(response.continent()).isEqualTo("아시아");
        verifyNoInteractions(countryRepository);
    }

    @Test
    void returnsUnknownWhenHeaderIsT1() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "T1");

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.unknown()).isTrue();
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("대한민국");
        assertThat(response.continent()).isEqualTo("아시아");
        verifyNoInteractions(countryRepository);
    }

    @Test
    void returnsUnknownWhenHeaderMissing() {
        MockHttpServletRequest request = new MockHttpServletRequest();

        CountryInfoResponse response = countryInfoService.resolve(request);

        assertThat(response.unknown()).isTrue();
        assertThat(response.countryCode()).isEqualTo("KR");
        assertThat(response.countryName()).isEqualTo("대한민국");
        assertThat(response.continent()).isEqualTo("아시아");
        verifyNoInteractions(countryRepository);
    }

    private Country mockCountry(String countryCode, String countryName, String continent) {
        Country country = mock(Country.class);
        when(country.getCountryCode()).thenReturn(countryCode);
        when(country.getCountryName()).thenReturn(countryName);
        when(country.getContinent()).thenReturn(continent);
        return country;
    }
}
