package com.star.wishhourbe.user.service;

import com.star.wishhourbe.global.auth.request.SignupRequestDto;
import com.star.wishhourbe.global.auth.response.EmailCheckResponseDto;
import org.springframework.stereotype.Service;

@Service
public interface UserService {

    void signup(SignupRequestDto request);

    EmailCheckResponseDto checkEmailExists(String email);

    void deleteUser(Long memberId);

}
