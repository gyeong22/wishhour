package com.star.wishhourbe.social.kakao.controller;

import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.global.auth.jwt.JwtUtil;
import com.star.wishhourbe.global.auth.service.RefreshTokenService;
import com.star.wishhourbe.social.entity.Provider;
import com.star.wishhourbe.social.service.SocialLoginService;
import com.star.wishhourbe.social.kakao.service.KakaoService;
import com.star.wishhourbe.user.entity.User;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@Slf4j
@RequestMapping("/api/v1")
public class KakaoLoginController {
    private final KakaoService kakaoService;
    private final SocialLoginService socialLoginService;
    private final JwtUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;

    @Value("${kakao.frontend-callback-url}")
    private String frontendKakaoCallbackUrl;

    @Value("${app.auth.kakao-cookie-secure:true}")
    private boolean kakaoCookieSecure;

    @GetMapping("/login/kakao/callback")
    public ResponseEntity<?> kakaoCallback(@RequestParam String code) throws Exception {
        String kakaoAccessToken = kakaoService.getAccessToken(code);

        String userInfo = kakaoService.getKakaoUserId(kakaoAccessToken) + "";

        log.info("uesrInfo: {}", userInfo);

        // 회원가입 or 로그인 처리
        User user = socialLoginService.loginOrSignup(userInfo, Provider.KAKAO, null, null);

        UserDetailsImpl userDetails = new UserDetailsImpl(user);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);
        refreshTokenService.saveRefreshToken(user.getEmail(), refreshToken);

        ResponseCookie cookie = ResponseCookie.from("refresh_token", refreshToken)
                .httpOnly(true)
                .secure(kakaoCookieSecure)
                .path("/")
                .maxAge(Duration.ofSeconds(jwtUtil.getRefreshTokenExpireSeconds()))
                .sameSite("Lax")
                .build();

        // 프론트로 redirect
        return ResponseEntity
                .status(HttpStatus.FOUND)
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .header(HttpHeaders.LOCATION, frontendKakaoCallbackUrl)
                .build();
    }
}
