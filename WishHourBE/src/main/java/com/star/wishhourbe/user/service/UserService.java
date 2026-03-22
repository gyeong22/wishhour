package com.star.wishhourbe.user.service;

import com.star.wishhourbe.global.auth.request.SignupRequestDto;
import com.star.wishhourbe.global.auth.response.EmailCheckResponseDto;
import com.star.wishhourbe.user.dto.*;
import jakarta.validation.Valid;
import org.springframework.stereotype.Service;

@Service
public interface UserService {

    void signup(SignupRequestDto request);

    EmailCheckResponseDto checkEmailExists(String email);

    void deleteUser(Long userId);

    UserInfoResponse getUserInfo(Long userId);

    UserPasswordUpdateResponse updatePassword(Long userId, @Valid UserPasswordUpdateRequest request);

    UserUpdateResponse updateUserInfo(Long userId, @Valid UserUpdateRequest request);

    void resetPassword(@Valid UserPasswordResetRequest request);
}
