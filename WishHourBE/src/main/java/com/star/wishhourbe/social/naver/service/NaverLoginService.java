package com.star.wishhourbe.social.naver.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.social.naver.dto.NaverProfile;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

@Service
@Slf4j
public class NaverLoginService {

    @Value("${naver.client-id}")
    private String clientId;

    @Value("${naver.client-secret}")
    private String clientSecret;

    @Value("${naver.redirect-uri}")
    private String redirectUri;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = new RestTemplate();

    public String getAccessToken(String code, String state) throws Exception {
        MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
        params.add("grant_type", "authorization_code");
        params.add("client_id", clientId);
        params.add("redirect_uri", redirectUri);
        params.add("code", code);
        params.add("state", state);

        if (StringUtils.hasText(clientSecret)) {
            params.add("client_secret", clientSecret);
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        HttpEntity<MultiValueMap<String, String>> request =
                new HttpEntity<>(params, headers);

        ResponseEntity<String> response;
        try {
            response = restTemplate.postForEntity(
                    "https://nid.naver.com/oauth2.0/token",
                    request,
                    String.class
            );
        } catch (HttpClientErrorException e) {
            log.error("네이버 로그인 토큰 오류 status={}, body={}",
                    e.getStatusCode(), e.getResponseBodyAsString());
            throw e;
        }

        JsonNode jsonNode = objectMapper.readTree(response.getBody());
        return jsonNode.get("access_token").asText();
    }

    public NaverProfile getNaverProfile(String accessToken) throws Exception {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);

        HttpEntity<Void> request = new HttpEntity<>(headers);

        ResponseEntity<String> response = restTemplate.exchange(
                "https://openapi.naver.com/v1/nid/me",
                HttpMethod.GET,
                request,
                String.class
        );

        JsonNode root = objectMapper.readTree(response.getBody());
        JsonNode responseNode = root.path("response");
        String id = responseNode.path("id").asText(null);
        String nickname = responseNode.path("nickname").asText(null);

        if (id == null || id.isBlank()) {
            throw new IllegalStateException("네이버 userId가 존재하지 않습니다.");
        }

        return new NaverProfile(id, nickname);
    }
}
