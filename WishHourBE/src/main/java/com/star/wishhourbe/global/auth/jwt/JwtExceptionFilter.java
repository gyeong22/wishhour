package com.star.wishhourbe.global.auth.jwt;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.ApiResponse;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.security.SignatureException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@RequiredArgsConstructor
@Slf4j
public class JwtExceptionFilter extends OncePerRequestFilter {

    private final ObjectMapper objectMapper;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        try {
            filterChain.doFilter(request, response);
        } catch (ExpiredJwtException e) {
            log.warn("JWT expired. uri={}", request.getRequestURI(), e);
            setErrorResponse(response, ErrorCode.EXPIRED_TOKEN);
        } catch (MalformedJwtException e) {
            log.warn("JWT malformed. uri={}", request.getRequestURI(), e);
            setErrorResponse(response, ErrorCode.MALFORMED_TOKEN);
        } catch (UnsupportedJwtException e) {
            log.warn("JWT unsupported. uri={}", request.getRequestURI(), e);
            setErrorResponse(response, ErrorCode.UNSUPPORTED_TOKEN);
        } catch (SignatureException e) {
            log.warn("JWT signature invalid. uri={}", request.getRequestURI(), e);
            setErrorResponse(response, ErrorCode.INVALID_SIGNATURE);
        } catch (IllegalArgumentException e) {
            log.warn("JWT illegal argument. uri={}", request.getRequestURI(), e);
            setErrorResponse(response, ErrorCode.INVALID_TOKEN);
        } catch (CustomException e) {
            log.warn(
                    "Custom exception in filter chain. uri={}, code={}",
                    request.getRequestURI(),
                    e.getErrorCode().getCode(),
                    e
            );
            setErrorResponse(response, e.getErrorCode());
        } catch (Exception e) {
            log.error("Unhandled exception in filter chain. uri={}", request.getRequestURI(), e);
            setErrorResponse(response, ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    private void setErrorResponse(HttpServletResponse response, ErrorCode errorCode) throws IOException {
        response.setContentType("application/json;charset=UTF-8");
        response.setStatus(errorCode.getStatus().value());
        ApiResponse<Object> failResponse = ApiResponse.fail(new CustomException(errorCode));
        objectMapper.writeValue(response.getWriter(), failResponse);
    }
}
