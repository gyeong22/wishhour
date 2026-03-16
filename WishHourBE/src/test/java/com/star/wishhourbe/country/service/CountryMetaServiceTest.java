package com.star.wishhourbe.country.service;

import com.star.wishhourbe.country.dto.CountryMetaResponse;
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
class CountryMetaServiceTest {

    @Mock
    private CountryRepository countryRepository;

    private CountryMetaService countryMetaService;

    @BeforeEach
    void setUp() {
        countryMetaService = new CountryMetaService(countryRepository);
    }

    @Test
    void resolvesKrFromCfIpCountryHeader() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "kr");
        when(countryRepository.findByCountryCode("KR")).thenReturn(Optional.of(mockCountry("KR", "대한민국", "아시아")));

        CountryMetaResponse response = countryMetaService.resolve(request);

        assertThat(response.iso2()).isEqualTo("KR");
        assertThat(response.nameKo()).isEqualTo("대한민국");
        assertThat(response.continentKo()).isEqualTo("아시아");
        assertThat(response.unknown()).isFalse();
    }

    @Test
    void resolvesUsFromCfIpCountryHeader() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "US");
        when(countryRepository.findByCountryCode("US")).thenReturn(Optional.of(mockCountry("US", "미합중국", "북아메리카")));

        CountryMetaResponse response = countryMetaService.resolve(request);

        assertThat(response.iso2()).isEqualTo("US");
        assertThat(response.nameKo()).isIn("미합중국", "미국");
        assertThat(response.continentKo()).isEqualTo("북아메리카");
        assertThat(response.unknown()).isFalse();
    }

    @Test
    void returnsUnknownWhenHeaderIsXx() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "XX");

        CountryMetaResponse response = countryMetaService.resolve(request);

        assertThat(response.unknown()).isTrue();
        assertThat(response.iso2()).isNull();
        verifyNoInteractions(countryRepository);
    }

    @Test
    void returnsUnknownWhenHeaderIsT1() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("CF-IPCountry", "T1");

        CountryMetaResponse response = countryMetaService.resolve(request);

        assertThat(response.unknown()).isTrue();
        assertThat(response.iso2()).isNull();
        verifyNoInteractions(countryRepository);
    }

    @Test
    void returnsUnknownWhenHeaderMissing() {
        MockHttpServletRequest request = new MockHttpServletRequest();

        CountryMetaResponse response = countryMetaService.resolve(request);

        assertThat(response.unknown()).isTrue();
        assertThat(response.iso2()).isNull();
        verifyNoInteractions(countryRepository);
    }

    private Country mockCountry(String iso2, String countryNameKo, String continentKo) {
        Country country = mock(Country.class);
        when(country.getCountryCode()).thenReturn(iso2);
        when(country.getCountryName()).thenReturn(countryNameKo);
        when(country.getContinent()).thenReturn(continentKo);
        return country;
    }
}
