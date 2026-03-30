package com.star.wishhourbe.social.naver.controller;

import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.global.auth.jwt.JwtUtil;
import com.star.wishhourbe.global.auth.service.RefreshTokenService;
import com.star.wishhourbe.social.entity.Provider;
import com.star.wishhourbe.social.naver.dto.NaverProfile;
import com.star.wishhourbe.social.naver.service.NaverLoginService;
import com.star.wishhourbe.social.service.SocialLoginService;
import com.star.wishhourbe.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;

@RestController
@RequestMapping("/api/v1/")
@RequiredArgsConstructor
@Slf4j
public class NaverLoginController {
    private final NaverLoginService naverLoginService;
    private final SocialLoginService socialLoginService;
    private final JwtUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;

    @Value("${naver.frontend-callback-url}")
    private String frontendNaverCallbackUrl;

    @Value("${app.auth.naver-cookie-secure:true}")
    private boolean naverCookieSecure;

    @GetMapping("/login/naver/callback")
    public ResponseEntity<?> naverCallback(
            @RequestParam String code,
            @RequestParam String state
    ) throws Exception {

        // TODO: state 검증 로직(서버에 저장한 state와 비교)
        String naverAccessToken = naverLoginService.getAccessToken(code, state);
        NaverProfile naverProfile = naverLoginService.getNaverProfile(naverAccessToken);

        User user = socialLoginService.loginOrSignup(naverProfile.id(), Provider.NAVER, null, naverProfile.nickname());

        UserDetailsImpl userDetails = new UserDetailsImpl(user);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);
        refreshTokenService.saveRefreshToken(user.getEmail(), refreshToken);

        ResponseCookie cookie = ResponseCookie.from("refresh_token", refreshToken)
                .httpOnly(true)
                .secure(naverCookieSecure)
                .path("/")
                .maxAge(Duration.ofSeconds(jwtUtil.getRefreshTokenExpireSeconds()))
                .sameSite("Lax")
                .build();

        return ResponseEntity
                .status(HttpStatus.FOUND)
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .header(HttpHeaders.LOCATION, frontendNaverCallbackUrl)
                .build();
    }
}