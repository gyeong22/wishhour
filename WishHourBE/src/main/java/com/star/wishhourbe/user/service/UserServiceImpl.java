package com.star.wishhourbe.user.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.global.auth.request.SignupRequestDto;
import com.star.wishhourbe.global.auth.response.EmailCheckResponseDto;
import com.star.wishhourbe.global.auth.service.RefreshTokenService;
import com.star.wishhourbe.mail.service.MailService;
import com.star.wishhourbe.user.dto.*;
import com.star.wishhourbe.user.entity.User;
import com.star.wishhourbe.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService{

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenService refreshTokenService;

    @Override
    @Transactional
    public void signup(SignupRequestDto signupDto) {
        // 1. 이메일 중복 검증
        if (userRepository.existsByEmail(signupDto.email())) {
            throw new CustomException(ErrorCode.DUPLICATED_USER);
        }

        // 2. User 생성
        User user = User.builder()
                .email(signupDto.email())
                .password(passwordEncoder.encode(signupDto.password()))
                .nickname(signupDto.nickname())
                .build();

        // 3. 저장
        userRepository.save(user);
    }

    @Override
    public EmailCheckResponseDto checkEmailExists(String email) {
        boolean exists = userRepository.existsByEmail(email);
        return new EmailCheckResponseDto(exists);
    }

    @Override
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // Redis에서 RefreshToken 삭제
        refreshTokenService.deleteRefreshToken(user.getEmail());

        userRepository.delete(user);
    }

    @Override
    public UserInfoResponse getUserInfo(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        return UserInfoResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .role(user.getRole())
                .allowAnonymousWish(user.getAllowAnonymousWish())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    @Override
    @Transactional
    public UserPasswordUpdateResponse updatePassword(Long userId, UserPasswordUpdateRequest request) {
        User user = userRepository.getUserById(userId);

        boolean isSame = passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword()
        );
        if(!isSame) {
            throw new CustomException(ErrorCode.PASSWORD_MISMATCH);
        }
        user.updatePassword(passwordEncoder.encode(request.getNewPassword()));

        userRepository.flush();

        return UserPasswordUpdateResponse.builder()
                .userId(user.getId())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    @Override
    @Transactional
    public UserUpdateResponse updateUserInfo(Long userId, UserUpdateRequest request) {
        User user = userRepository.getUserById(userId);

        if (request.getNickname() != null) {
            user.updateNickname(request.getNickname());
        }
        if (request.getAllowAnonymousWish() != null) {
            user.updateAllowAnonymousWish(request.getAllowAnonymousWish());
        }

        return UserUpdateResponse.builder()
                .userId(user.getId())
                .nickname(user.getNickname())
                .allowAnonymousWish(user.getAllowAnonymousWish())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    @Override
    @Transactional
    public void resetPassword(UserPasswordResetRequest request) {
        User user = userRepository.findByEmail(request.getEmail().trim())
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        boolean isSamePassword = passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword()
        );
        if (isSamePassword) {
            throw new CustomException(ErrorCode.SAME_AS_OLD_PASSWORD);
        }

        user.updatePassword(passwordEncoder.encode(request.getNewPassword()));

        userRepository.flush();
    }

}
