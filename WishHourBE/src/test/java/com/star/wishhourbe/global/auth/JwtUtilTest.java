package com.star.wishhourbe.global.auth;

import com.star.wishhourbe.global.auth.jwt.JwtUtil;
import com.star.wishhourbe.user.entity.User;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("JwtUtil 테스트")
class JwtUtilTest {

    private static final String TEST_SECRET = "testsecretkeyfortestingjwttokenvalidationandencryption";
    private static final long ACCESS_TOKEN_EXPIRE_PERIOD_MS = 3_600_000L;
    private static final long REFRESH_TOKEN_EXPIRE_PERIOD_MS = 604_800_000L;

    private JwtUtil jwtUtil;
    private UserDetailsImpl userDetails;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        // JwtUtil의 secretKey를 테스트용으로 설정
        ReflectionTestUtils.setField(jwtUtil, "secret", TEST_SECRET);
        ReflectionTestUtils.setField(jwtUtil, "accessTokenExpirePeriodMs", ACCESS_TOKEN_EXPIRE_PERIOD_MS);
        ReflectionTestUtils.setField(jwtUtil, "refreshTokenExpirePeriodMs", REFRESH_TOKEN_EXPIRE_PERIOD_MS);
        jwtUtil.init();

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
        String token = jwtUtil.generateAccessToken(userDetails);

        assertNotNull(token);
        assertTrue(token.length() > 0);
    }

    @Test
    @DisplayName("RefreshToken 생성 성공")
    void testGenerateRefreshToken() {
        String token = jwtUtil.generateRefreshToken(userDetails);

        assertNotNull(token);
        assertTrue(token.length() > 0);
    }

    @Test
    @DisplayName("validate token")
    void testValidateToken() {
        String token = jwtUtil.generateAccessToken(userDetails);

        Claims claims = jwtUtil.validateToken(token);

        // Then
        assertNotNull(claims);
        assertEquals("test@example.com", claims.getSubject());
        assertEquals("access", claims.get("type"));
    }

    @Test
    @DisplayName("token contains email subject")
    void testTokenContainsEmail() {
        String token = jwtUtil.generateAccessToken(userDetails);

        Claims claims = jwtUtil.validateToken(token);

        assertEquals("test@example.com", claims.getSubject());
    }

    @Test
    @DisplayName("AccessToken에 role claim 포함")
    void testAccessTokenContainsRole() {
        String token = jwtUtil.generateAccessToken(userDetails);

        Claims claims = jwtUtil.validateToken(token);

        assertEquals("USER", claims.get("role"));
    }

    @Test
    @DisplayName("RefreshToken에 role claim 미포함")
    void testRefreshTokenDoesNotContainRole() {
        String token = jwtUtil.generateRefreshToken(userDetails);

        Claims claims = jwtUtil.validateToken(token);

        assertEquals("refresh", claims.get("type"));
        assertNull(claims.get("role"));
    }

    @Test
    @DisplayName("토큰 남은 시간 계산")
    void testGetRemainingTime() {
        String token = jwtUtil.generateAccessToken(userDetails);

        long remainingTime = jwtUtil.getRemainingTime(token);

        assertTrue(remainingTime > 0);
    }

    @Test
    @DisplayName("잘못된 토큰 검증 실패")
    void testValidateInvalidToken() {
        String invalidToken = "invalid.token.here";

        assertThrows(Exception.class, () -> jwtUtil.validateToken(invalidToken));
    }
}
