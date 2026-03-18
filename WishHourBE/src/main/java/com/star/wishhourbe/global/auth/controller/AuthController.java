package com.star.wishhourbe.global.auth.controller;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.global.auth.request.RefreshTokenRequestDto;
import com.star.wishhourbe.global.auth.request.SignupRequestDto;
import com.star.wishhourbe.global.auth.response.AccessTokenResponseDto;
import com.star.wishhourbe.global.auth.response.EmailCheckResponseDto;
import com.star.wishhourbe.global.auth.service.AuthService;
import com.star.wishhourbe.user.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.CookieValue;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;
    private final UserService userService;

    // Refresh Token으로 Access Token 재발급
    @PostMapping("/token/refresh")
    public ResponseEntity<ApiResponse<AccessTokenResponseDto>> refresh(@CookieValue(name = "refresh_token") String refreshToken) {
        String accessToken = authService.refreshAccessToken(refreshToken);

        return ResponseEntity
                .ok(ApiResponse.success(new AccessTokenResponseDto(accessToken)));
    }

    // 스프링 시큐리티가 가져가서 로그인 요청을 처리하므로,
    // 컨트롤러 클래스에 없더라도 동일 url로 로그인 요청 시 정상 처리 됨.

    // 로그아웃
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(@AuthenticationPrincipal UserDetailsImpl userDetails, HttpServletRequest request) {
        String email = userDetails.getUsername();

        // Authorization 헤더에서 Access Token 추출
        String authorizationHeader = request.getHeader("Authorization");
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new CustomException(ErrorCode.NOT_FOUND_AUTHORIZATION_HEADER);
        }

        String accessToken = authorizationHeader.substring(7);

        // 로그아웃 처리
        authService.logout(email, accessToken);
        return ResponseEntity.ok(ApiResponse.successWithoutData("로그아웃 되었습니다."));
    }

    // 회원가입
    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<Void>> signup(@Valid @RequestBody SignupRequestDto request) {
        userService.signup(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.successWithoutData("회원가입에 성공하였습니다"));
    }

    // 이메일 중복 확인
    @GetMapping("/email/check")
    public ResponseEntity<ApiResponse<EmailCheckResponseDto>> checkEmail(@RequestParam String email) {
        EmailCheckResponseDto response = userService.checkEmailExists(email);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // 회원 탈퇴
    @DeleteMapping("/delete")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        userService.deleteUser(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.successWithoutData("회원탈퇴에 성공하였습니다"));
    }
}
