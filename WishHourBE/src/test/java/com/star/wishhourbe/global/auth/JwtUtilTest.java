package com.star.wishhourbe.global.auth;

import com.star.wishhourbe.global.auth.jwt.JwtUtil;
import com.star.wishhourbe.user.entity.User;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("JwtUtil 테스트")
class JwtUtilTest {

    private JwtUtil jwtUtil;
    private UserDetailsImpl userDetails;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        // JwtUtil의 secretKey를 테스트용으로 설정
        ReflectionTestUtils.setField(jwtUtil, "secretKey", "testsecretkeyfortestingjwttokenvalidationandencryption");
        ReflectionTestUtils.setField(jwtUtil, "accessTokenExpiration", 3600000L);
        ReflectionTestUtils.setField(jwtUtil, "refreshTokenExpiration", 604800000L);

        User testUser = User.builder()
                .email("test@example.com")
                .password("password123")
                .nickname("testuser")
                .build();

        userDetails = new UserDetailsImpl(testUser);
    }

    @Test
    @DisplayName("AccessToken 생성 성공")
    void testGenerateAccessToken() {
        // When
        String token = jwtUtil.generateAccessToken(userDetails);

        // Then
        assertNotNull(token);
        assertTrue(token.length() > 0);
    }

    @Test
    @DisplayName("RefreshToken 생성 성공")
    void testGenerateRefreshToken() {
        // When
        String token = jwtUtil.generateRefreshToken(userDetails);

        // Then
        assertNotNull(token);
        assertTrue(token.length() > 0);
    }

    @Test
    @DisplayName("토큰 검증 성공")
    void testValidateToken() {
        // Given
        String token = jwtUtil.generateAccessToken(userDetails);

        // When
        Claims claims = jwtUtil.validateToken(token);

        // Then
        assertNotNull(claims);
        assertEquals("test@example.com", claims.getSubject());
        assertEquals("access", claims.get("type"));
    }

    @Test
    @DisplayName("토큰 subject에 이메일 포함")
    void testTokenContainsEmail() {
        // Given
        String token = jwtUtil.generateAccessToken(userDetails);

        // When
        Claims claims = jwtUtil.validateToken(token);

        // Then
        assertEquals("test@example.com", claims.getSubject());
    }

    @Test
    @DisplayName("AccessToken에 role claim 포함")
    void testAccessTokenContainsRole() {
        // Given
        String token = jwtUtil.generateAccessToken(userDetails);

        // When
        Claims claims = jwtUtil.validateToken(token);

        // Then
        assertEquals("USER", claims.get("role"));
    }

    @Test
    @DisplayName("RefreshToken에 role claim 미포함")
    void testRefreshTokenDoesNotContainRole() {
        // Given
        String token = jwtUtil.generateRefreshToken(userDetails);

        // When
        Claims claims = jwtUtil.validateToken(token);

        // Then
        assertEquals("refresh", claims.get("type"));
        assertNull(claims.get("role"));
    }

    @Test
    @DisplayName("토큰 남은 시간 계산")
    void testGetRemainingTime() {
        // Given
        String token = jwtUtil.generateAccessToken(userDetails);

        // When
        long remainingTime = jwtUtil.getRemainingTime(token);

        // Then
        assertTrue(remainingTime > 0);
    }

    @Test
    @DisplayName("잘못된 토큰 검증 실패")
    void testValidateInvalidToken() {
        // Given
        String invalidToken = "invalid.token.here";

        // Then
        assertThrows(Exception.class, () -> jwtUtil.validateToken(invalidToken));
    }
}
