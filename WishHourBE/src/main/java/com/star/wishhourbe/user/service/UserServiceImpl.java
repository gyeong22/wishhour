package com.star.wishhourbe.user.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.global.auth.request.SignupRequestDto;
import com.star.wishhourbe.global.auth.response.EmailCheckResponseDto;
import com.star.wishhourbe.global.auth.service.RefreshTokenService;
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
}
