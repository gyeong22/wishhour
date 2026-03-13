package com.star.wishhourbe.global.auth.jwt;

import com.star.wishhourbe.global.auth.UserDetailsImpl;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtUtil {
    // 추후 JwtProperties를 이용한 자바 객체 기반 설정으로 리팩토링 가능 (@Value를 통한 바인딩 x)

    @Value("${jwt.access-token-expire-period}")
    private long accessTokenExpirePeriodMs;

    @Value("${jwt.refresh-token-expire-period}")
    private long refreshTokenExpirePeriodMs;

    // 원본 비밀 문자열
    @Value("${jwt.secret}")
    private String secret;

    // 실제 JWT 서명에 사용하는 Key 객체
    private SecretKey secretKey;

    @PostConstruct
    public void init() {
        secretKey = Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        );
    }

    // Access Token 생성
    public String generateAccessToken(UserDetailsImpl userDetails) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + accessTokenExpirePeriodMs);

        return Jwts.builder()
                .subject(userDetails.getUsername()) // email
                .claim("type", "access")
                .claim("role", userDetails.getRole().name())
                .issuedAt(now)
                .expiration(expiry)
                .signWith(secretKey)
                .compact();
    }

    // Refresh Token 생성
    public String generateRefreshToken(UserDetailsImpl userDetails) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + refreshTokenExpirePeriodMs);

        return Jwts.builder()
                .subject(userDetails.getUsername()) // email
                .claim("type", "refresh")
                .issuedAt(now)
                .expiration(expiry)
                .signWith(secretKey)
                .compact();
    }

    // 토큰 유효성 검증
    public Claims validateToken(String token) {
        return Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token) // 토큰 검증 실패 시 예외 던짐
            .getPayload();
    }

    // 토큰의 남은 유효 시간 계산 (밀리초)
    public long getRemainingTime(String token) {
        Claims claims = validateToken(token);
        Date expiration = claims.getExpiration();
        long remainingTime = claims.getExpiration().getTime() - System.currentTimeMillis();
        return Math.max(remainingTime, 0);
    }

    // Refresh Token 만료 시간 조회 (초 단위)
    public long getRefreshTokenExpireSeconds() {
        return refreshTokenExpirePeriodMs / 1000;
    }

}
