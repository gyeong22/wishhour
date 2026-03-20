package com.star.wishhourbe.global.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.global.auth.jwt.JwtUtil;
import com.star.wishhourbe.global.auth.request.LoginRequestDto;
import com.star.wishhourbe.global.auth.service.RefreshTokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.AbstractAuthenticationProcessingFilter;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;

@Slf4j
public class DefaultAuthenticationFilter extends AbstractAuthenticationProcessingFilter {

	private static final RequestMatcher DEFAULT_REQUEST_MATCHER =
		PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/v1/auth/login");

	private final AuthenticationManager authenticationManager;
	private final JwtUtil jwtUtil;
	private final RefreshTokenService refreshTokenService;
	private final ObjectMapper objectMapper;

	public DefaultAuthenticationFilter(AuthenticationManager authenticationManager, JwtUtil jwtUtil,
                                       RefreshTokenService refreshTokenService, ObjectMapper objectMapper) {
		super(DEFAULT_REQUEST_MATCHER);
		this.authenticationManager = authenticationManager;
		this.jwtUtil = jwtUtil;
		this.refreshTokenService = refreshTokenService;
		this.objectMapper = objectMapper;
	}

	@Override
	public Authentication attemptAuthentication(HttpServletRequest request, HttpServletResponse response)
		throws AuthenticationException, IOException {

		LoginRequestDto loginDto = objectMapper.readValue(request.getInputStream(), LoginRequestDto.class);
		log.info("로그인 시도 이메일: {}", loginDto.email());

		UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(
			loginDto.email(),
			loginDto.password()
		);

		return authenticationManager.authenticate(authenticationToken);
	}

	@Override
	protected void successfulAuthentication(HttpServletRequest request, HttpServletResponse response, FilterChain chain,
		Authentication authResult)
		throws IOException, ServletException {

		UserDetailsImpl userDetails = (UserDetailsImpl)authResult.getPrincipal();
		String email = userDetails.getUsername();

		// Access Token, Refresh Token 발급
		String accessToken = jwtUtil.generateAccessToken(userDetails);
		String refreshToken = jwtUtil.generateRefreshToken(userDetails);

		// Refresh Token을 Redis에 저장
		refreshTokenService.saveRefreshToken(email, refreshToken);

		// Set-Cookie로 Refresh Token 설정
		ResponseCookie cookie = ResponseCookie.from("refresh_token", refreshToken)
				.httpOnly(true)
				.secure(true)
				.path("/")
				.maxAge(Duration.ofSeconds(jwtUtil.getRefreshTokenExpireSeconds()))
				.sameSite("Lax")
				.build();
		response.setHeader(HttpHeaders.SET_COOKIE, cookie.toString());

		// 응답 본문에 Access Token 추가
		ApiResponse<Map<String, String>> successResponse = ApiResponse.success(Map.of("access_token", accessToken));
		objectMapper.writeValue(response.getWriter(), successResponse);
	}

	@Override
	protected void unsuccessfulAuthentication(HttpServletRequest request, HttpServletResponse response, AuthenticationException failed) throws IOException, ServletException {
		response.setContentType("application/json;charset=UTF-8");
ㅇ
		ErrorCode errorCode;

		if (failed instanceof InternalAuthenticationServiceException) {
			// 내부 서버 오류 (DB 장애 등) → 500
			response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
			errorCode = ErrorCode.INTERNAL_SERVER_ERROR;
		} else if (failed instanceof BadCredentialsException || failed instanceof UsernameNotFoundException) {
			// 잘못된 이메일 또는 비밀번호 → 401
			response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
			errorCode = ErrorCode.FAILURE_LOGIN;
		} else {
			// 기타 인증 실패 → 401
			response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
			errorCode = ErrorCode.FAILURE_LOGIN;
		}

		ApiResponse<Object> failResponse = ApiResponse.fail(new CustomException(errorCode));
		objectMapper.writeValue(response.getWriter(), failResponse);
	}


}
