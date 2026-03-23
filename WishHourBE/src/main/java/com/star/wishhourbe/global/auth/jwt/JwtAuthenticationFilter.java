package com.star.wishhourbe.global.auth.jwt;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.global.auth.service.TokenBlacklistService;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;
    private final TokenBlacklistService tokenBlacklistService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        String requestURI = request.getRequestURI();
        String method = request.getMethod();

        // 신고 API인지 먼저 판별
        boolean isWishReportRequest =
                "POST".equals(method) && requestURI.matches("^/api/v1/wishes/\\d+/reports$");
        // 신고 상세 조회
        boolean isWishDetailRequest =
                "GET".equals(method) && requestURI.matches("^/api/v1/wishes/\\d+$");

        // JWT 검증 스킵할 경로들
        if ("/api/v1/auth/login".equals(requestURI) ||
                "/api/v1/auth/signup".equals(requestURI) ||
                "/api/v1/auth/token/refresh".equals(requestURI) ||
                // 신고API는 스킵X
                (requestURI.startsWith("/api/v1/wishes") && !isWishReportRequest) ||
                requestURI.startsWith("/api/v1/events") ||
                requestURI.startsWith("/api/v1/share-links") ||
                "/api/v1/wishes/ingest".equals(requestURI) ||
                // 국가 조회 API는 JWT 없이 호출
                "/api/v1/country".equals(requestURI) ||
                "/api/v1/country/".equals(requestURI) ||
                "/api/v1/country/country_id".equals(requestURI) ||
                "/api/v1/auth/email/check".equals(requestURI) || // 이메일 중복 확인 (회원가입 전 체크)
                "/api/v1/auth/email-verifications".equals(requestURI) || // 이메일로 인증코드 발송
                "/api/v1/auth/email-verifications/confirm".equals(requestURI) || // 인증코드 확인
                "/api/v1/auth/password-resets/email-verifications".equals(requestURI) ||
                "/api/v1/auth/password-resets/email-verifications/confirm".equals(requestURI) ||
                "/api/v1/users/password/reset".equals(requestURI) ||
                "/api/v1/login/kakao/callback".equals(requestURI) ||
                requestURI.startsWith("/api-docs") // 기존 api-docs 경로
        ) {
            log.debug("JwtAuthentication 스킵: {}", requestURI);
            filterChain.doFilter(request, response);
            return;
        }

        String authorizationHeader = request.getHeader("Authorization");

//        // 1. "Authorization" 헤더가 없거나 "Bearer "로 시작하지 않으면 skip
//        if (!StringUtils.hasText(authorizationHeader) || !authorizationHeader.startsWith("Bearer ")) {
//            throw new CustomException(ErrorCode.INVALID_HEADER_ERROR);
//        }

        // 1) 헤더 없으면 익명(anonymous)으로 통과
        if (!StringUtils.hasText(authorizationHeader)) {
            filterChain.doFilter(request, response);
            return;
        }

        // 2) 헤더는 있는데 Bearer 형식이 아니면 에러
        if (!authorizationHeader.startsWith("Bearer ")) {
            throw new CustomException(ErrorCode.INVALID_HEADER_ERROR);
        }

        // 2. "Bearer " 접두사 제거
        String accessToken = authorizationHeader.substring(7);

        // 3. 토큰 유효성 검증
        if (StringUtils.hasText(accessToken)) {
            // 3-1. JWT 서명 및 만료 검증
            Claims claims = jwtUtil.validateToken(accessToken);

            // 3-2. 블랙리스트 확인 (로그아웃된 토큰 체크)
            if (tokenBlacklistService.isBlacklisted(accessToken)) {
                throw new CustomException(ErrorCode.TOKEN_BLACKLISTED);
            }

            // 3-3. 사용자 인증 정보 설정
            String email = claims.getSubject();
            UserDetails userDetails = userDetailsService.loadUserByUsername(email);

            Authentication authentication = new UsernamePasswordAuthenticationToken(
                    userDetails,
                    null,
                    userDetails.getAuthorities()
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        filterChain.doFilter(request, response);
    }
}
