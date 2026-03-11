package com.star.wishhourbe.global.auth.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.global.auth.jwt.JwtUtil;
import com.star.wishhourbe.user.entity.User;
import com.star.wishhourbe.user.repository.UserRepository;
import com.star.wishhourbe.user.service.UserService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {
	private final JwtUtil jwtUtil;
	private final RefreshTokenService refreshTokenService;
	private final TokenBlacklistService tokenBlacklistService;
	private final UserRepository userRepository;

	// Refresh Token으로 Access Token 재발급
	public String refreshAccessToken(String refreshToken) {
		try {
			// Refresh Token 검증
			Claims claims = jwtUtil.validateToken(refreshToken);
			String email = claims.getSubject();

			// Redis에 저장된 Refresh Token과 비교
			String storedToken = refreshTokenService.getRefreshToken(email);
			if (storedToken == null) {
				throw new CustomException(ErrorCode.REFRESH_TOKEN_NOT_FOUND);
			}

			if (!storedToken.equals(refreshToken)) {
				throw new CustomException(ErrorCode.INVALID_REFRESH_TOKEN);
			}

			// DB에서 사용자 정보 조회
			User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

			// UserDetailsImpl 생성 및 Access Token 발급
			UserDetailsImpl userDetails = new UserDetailsImpl(user);
			String accessToken = jwtUtil.generateAccessToken(userDetails);

			log.info("Access token 재발급 완료: {}", email);

			return accessToken;

		} catch (CustomException error) {
			throw error;
		} catch (Exception error) {
			log.error("Refresh token 검증 실패", error);
			throw new CustomException(ErrorCode.INVALID_REFRESH_TOKEN);
		}
	}

	// 로그아웃
	public void logout(String email, String accessToken) {
		// Access Token을 블랙리스트에 추가
		tokenBlacklistService.addToBlacklist(accessToken);

		// Refresh Token을 Redis에서 삭제
		refreshTokenService.deleteRefreshToken(email);

		log.info("로그아웃: {}", email);
	}
}
