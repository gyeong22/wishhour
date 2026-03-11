package com.star.wishhourbe.global.auth;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.global.auth.service.AuthService;
import com.star.wishhourbe.global.auth.service.RefreshTokenService;
import com.star.wishhourbe.global.auth.service.TokenBlacklistService;
import com.star.wishhourbe.global.auth.jwt.JwtUtil;
import com.star.wishhourbe.user.entity.User;
import com.star.wishhourbe.user.repository.UserRepository;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuthService 테스트")
class AuthServiceTest {

    @Mock
    private JwtUtil jwtUtil;

    @Mock
    private RefreshTokenService refreshTokenService;

    @Mock
    private TokenBlacklistService tokenBlacklistService;

    @Mock
    private UserRepository userRepository;

    private AuthService authService;
    private User testUser;
    private UserDetailsImpl userDetails;
    private String refreshToken;

    @BeforeEach
    void setUp() {
        authService = new AuthService(jwtUtil, refreshTokenService, tokenBlacklistService, userRepository);

        testUser = User.builder()
                .email("test@example.com")
                .password("$2a$10$test")
                .nickname("testuser")
                .build();

        userDetails = new UserDetailsImpl(testUser);
        refreshToken = "test.refresh.token";
    }

    @Test
    @DisplayName("Refresh Token으로 Access Token 재발급 성공")
    void testRefreshAccessTokenSuccess() {
        // Given
        String newAccessToken = "new.access.token";
        Claims claims = mock(Claims.class);
        when(claims.getSubject()).thenReturn("test@example.com");
        when(jwtUtil.validateToken(refreshToken)).thenReturn(claims);
        when(refreshTokenService.getRefreshToken("test@example.com")).thenReturn(refreshToken);
        when(userRepository.findByEmail("test@example.com")).thenReturn(java.util.Optional.of(testUser));
        when(jwtUtil.generateAccessToken(any())).thenReturn(newAccessToken);

        // When
        String result = authService.refreshAccessToken(refreshToken);

        // Then
        assertNotNull(result);
        assertEquals(newAccessToken, result);
        verify(jwtUtil).validateToken(refreshToken);
        verify(refreshTokenService).getRefreshToken("test@example.com");
    }

    @Test
    @DisplayName("유효하지 않은 Refresh Token으로 재발급 실패")
    void testRefreshAccessTokenWithInvalidToken() {
        // Given
        String invalidToken = "invalid.refresh.token";
        when(jwtUtil.validateToken(invalidToken)).thenThrow(new RuntimeException("Invalid token"));

        // Then
        assertThrows(CustomException.class, () -> authService.refreshAccessToken(invalidToken));
    }

    @Test
    @DisplayName("로그아웃 시 Refresh Token 삭제")
    void testLogoutDeletesRefreshToken() {
        // Given
        String accessToken = "test.access.token";

        // When
        authService.logout(testUser.getEmail(), accessToken);

        // Then
        verify(refreshTokenService).deleteRefreshToken(testUser.getEmail());
    }

    @Test
    @DisplayName("로그아웃 시 Access Token 블랙리스트 추가")
    void testLogoutAddsAccessTokenToBlacklist() {
        // Given
        String accessToken = "test.access.token";

        // When
        authService.logout(testUser.getEmail(), accessToken);

        // Then
        verify(tokenBlacklistService).addToBlacklist(accessToken);
    }

    @Test
    @DisplayName("저장되지 않은 Refresh Token으로 재발급 실패")
    void testRefreshAccessTokenNotFound() {
        // Given
        Claims claims = mock(Claims.class);
        when(claims.getSubject()).thenReturn("test@example.com");
        when(jwtUtil.validateToken(refreshToken)).thenReturn(claims);
        when(refreshTokenService.getRefreshToken("test@example.com")).thenReturn(null);

        // Then
        assertThrows(CustomException.class, () -> authService.refreshAccessToken(refreshToken));
    }
}
