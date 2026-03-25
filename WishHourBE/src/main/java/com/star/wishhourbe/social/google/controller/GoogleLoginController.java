package com.star.wishhourbe.social.google.controller;

import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.global.auth.jwt.JwtUtil;
import com.star.wishhourbe.global.auth.service.RefreshTokenService;
import com.star.wishhourbe.social.entity.Provider;
import com.star.wishhourbe.social.google.service.GoogleService;
import com.star.wishhourbe.social.service.SocialLoginService;
import com.star.wishhourbe.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Slf4j
public class GoogleLoginController {

    private final GoogleService googleService;
    private final SocialLoginService socialLoginService;
    private final JwtUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;

    @Value("${google.frontend-callback-url}")
    private String frontendGoogleCallbackUrl;

    @Value("${app.auth.naver-cookie-secure:true}")
    private boolean googleCookieSecure;

    @GetMapping("/login/google/callback")
    public ResponseEntity<?> googleCallback(@RequestParam String code) throws Exception {
        String googleAccessToken = googleService.getAccessToken(code);

        String userInfo = googleService.getGoogleUserId(googleAccessToken) + "";

        log.info("uesrInfo: {}", userInfo);

        // 회원가입 or 로그인 처리
        User user = socialLoginService.loginOrSignup(userInfo, Provider.GOOGLE, null, null);

        UserDetailsImpl userDetails = new UserDetailsImpl(user);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);
        refreshTokenService.saveRefreshToken(user.getEmail(), refreshToken);

        ResponseCookie cookie = ResponseCookie.from("refresh_token", refreshToken)
                .httpOnly(true)
                .secure(googleCookieSecure)
                .path("/")
                .maxAge(Duration.ofSeconds(jwtUtil.getRefreshTokenExpireSeconds()))
                .sameSite("Lax")
                .build();

        // 프론트로 redirect
        return ResponseEntity
                .status(HttpStatus.FOUND)
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .header(HttpHeaders.LOCATION, frontendGoogleCallbackUrl)
                .build();
    }

}
