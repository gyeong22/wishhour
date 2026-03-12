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
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@RequiredArgsConstructor
public class JwtExceptionFilter extends OncePerRequestFilter {
    private final ObjectMapper objectMapper;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        try {
            filterChain.doFilter(request, response);
        } catch (ExpiredJwtException e) {           // JWT 만료
            setErrorResponse(response, ErrorCode.EXPIRED_TOKEN);
        } catch (MalformedJwtException e) {         // 형식 잘못됨
            setErrorResponse(response, ErrorCode.MALFORMED_TOKEN);
        } catch (UnsupportedJwtException e) {       // 지원 안 하는 형식
            setErrorResponse(response, ErrorCode.UNSUPPORTED_TOKEN);
        } catch (SignatureException e) {            // JWT 서명 검증 실패
            setErrorResponse(response, ErrorCode.INVALID_SIGNATURE);
        } catch (IllegalArgumentException e) {      // 잘못된 인자
            setErrorResponse(response, ErrorCode.INVALID_TOKEN);
        } catch (CustomException e) {
            setErrorResponse(response, e.getErrorCode());
        } catch (Exception e) {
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
