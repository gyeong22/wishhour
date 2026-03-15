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
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String requestURI = request.getRequestURI();

        // Skip JWT validation for public endpoints.
        if ("/api/v1/auth/login".equals(requestURI) ||
                "/api/v1/auth/signup".equals(requestURI) ||
                "/api/v1/auth/token/refresh".equals(requestURI) ||
                "/api/v1/auth/email-verifications".equals(requestURI) ||
                "/api/v1/auth/email-verifications/confirm".equals(requestURI) ||
                "/api/v1/auth/password-resets/email-verifications".equals(requestURI) ||
                requestURI.startsWith("/api-docs")) {
            log.debug("JwtAuthentication skip: {}", requestURI);
            filterChain.doFilter(request, response);
            return;
        }

        String authorizationHeader = request.getHeader("Authorization");

        if (!StringUtils.hasText(authorizationHeader) || !authorizationHeader.startsWith("Bearer ")) {
            throw new CustomException(ErrorCode.INVALID_HEADER_ERROR);
        }

        String accessToken = authorizationHeader.substring(7);

        if (StringUtils.hasText(accessToken)) {
            Claims claims = jwtUtil.validateToken(accessToken);

            if (tokenBlacklistService.isBlacklisted(accessToken)) {
                throw new CustomException(ErrorCode.TOKEN_BLACKLISTED);
            }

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
