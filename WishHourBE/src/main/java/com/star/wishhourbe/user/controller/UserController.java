package com.star.wishhourbe.user.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.user.dto.*;
import com.star.wishhourbe.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {
    // 회원가입 등은 auth에 있음

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserInfoResponse>> getMyInfo(
            @AuthenticationPrincipal UserDetailsImpl userPrincipal
    ) {
        Long userId = userPrincipal.getUserId();
        UserInfoResponse res = userService.getUserInfo(userId);

        return ResponseEntity.ok(ApiResponse.success("정보 조회 성공", res));
    }

    @PatchMapping("/me")
    public ResponseEntity<ApiResponse<UserUpdateResponse>> updateMyInfo(
            @AuthenticationPrincipal UserDetailsImpl userPrincipal,
            @Valid @RequestBody UserUpdateRequest request
    ) {
        Long userId = userPrincipal.getUserId();
        return ResponseEntity.ok(
                ApiResponse.success(userService.updateUserInfo(userId, request))
        );
    }

    @PatchMapping("/me/password")
    public ResponseEntity<ApiResponse<UserPasswordUpdateResponse>> updateMyPassword(
            @AuthenticationPrincipal UserDetailsImpl userPrincipal,
            @Valid @RequestBody UserPasswordUpdateRequest request
    ) {
        return ResponseEntity.ok(
                ApiResponse.success(userService.updatePassword(userPrincipal.getUserId(), request))
        );
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<UserInfoResponse>> getUserInfo(
        @PathVariable Long userId
            ) {
        UserInfoResponse res = userService.getUserInfo(userId);

        return ResponseEntity.ok(ApiResponse.success("정보 조회 성공", res));
    }

    // 비밀번호 찾기 페이지에서 변경하는 경우
    @PatchMapping("/password/reset")
    public ResponseEntity<ApiResponse<Void>> resetMyPassword(
            @Valid @RequestBody UserPasswordResetRequest request
    ) {
        userService.resetPassword(request);

        return ResponseEntity.ok(
                ApiResponse.successWithoutData("비밀번호 재설정 완료")
        );
    }



}

//    @PatchMapping("/{userId}")
//    public ResponseEntity<ApiResponse<UserUpdateResponse>> updateUserInfo(
//            @PathVariable Long userId,
//            @Valid @RequestBody UserUpdateRequest request
//    ) {
//        UserUpdateResponse res = userService.updateUserInfo(userId, request);
//
//        return ResponseEntity.ok(ApiResponse.success("회원정보 수정 성공", res));
//    }
//
//    @PatchMapping("/{userId}/password")
//    public ResponseEntity<ApiResponse<UserPasswordUpdateResponse>> updatePassword(
//            @PathVariable Long userId,
//            @Valid @RequestBody UserPasswordUpdateRequest request
//    ) {
//        UserPasswordUpdateResponse res = userService.updatePassword(userId, request);
//
//        return ResponseEntity.ok(ApiResponse.success("비밀번호 수정 성공", res));
//    }