package com.star.wishhourbe.global.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.global.auth.request.LoginRequestDto;
import com.star.wishhourbe.global.auth.request.SignupRequestDto;
import com.star.wishhourbe.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("인증 통합 테스트")
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final String BASE_URL = "/api/v1/auth";

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("회원가입 성공")
    void testSignupSuccess() throws Exception {
        // Given
        SignupRequestDto signupRequest = new SignupRequestDto(
                "user@example.com",
                "Password123",
                "testuser"
        );

        // When & Then
        mockMvc.perform(post(BASE_URL + "/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value(containsString("회원가입")));
    }

    @Test
    @DisplayName("중복된 이메일로 회원가입 실패")
    void testSignupDuplicateEmail() throws Exception {
        // Given
        SignupRequestDto signupRequest = new SignupRequestDto(
                "duplicate@example.com",
                "Password123",
                "user1"
        );

        // 첫 번째 회원가입
        mockMvc.perform(post(BASE_URL + "/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupRequest)));

        // 두 번째 회원가입 시도 (같은 이메일)
        mockMvc.perform(post(BASE_URL + "/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupRequest)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("DUPLICATED_USER"));
    }

    @Test
    @DisplayName("잘못된 비밀번호 패턴으로 회원가입 실패")
    void testSignupInvalidPassword() throws Exception {
        // Given - 비밀번호가 숫자 없음
        SignupRequestDto signupRequest = new SignupRequestDto(
                "user@example.com",
                "OnlyLetters",  // ❌ 숫자 없음
                "testuser"
        );

        // When & Then
        mockMvc.perform(post(BASE_URL + "/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupRequest)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("잘못된 닉네임 길이로 회원가입 실패")
    void testSignupInvalidNickname() throws Exception {
        // Given - 닉네임이 1자 (최소 2자)
        SignupRequestDto signupRequest = new SignupRequestDto(
                "user@example.com",
                "Password123",
                "a"  // ❌ 1자
        );

        // When & Then
        mockMvc.perform(post(BASE_URL + "/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupRequest)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("이메일 중복 확인 - 존재함")
    void testCheckEmailExists() throws Exception {
        // Given - 사용자 생성 및 로그인해서 토큰 획득
        SignupRequestDto signupRequest = new SignupRequestDto(
                "exists@example.com",
                "Password123",
                "testuser"
        );

        mockMvc.perform(post(BASE_URL + "/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupRequest)));

        LoginRequestDto loginRequest = new LoginRequestDto(
                "exists@example.com",
                "Password123"
        );

        MvcResult loginResult = mockMvc.perform(post(BASE_URL + "/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        String responseBody = loginResult.getResponse().getContentAsString();
        com.fasterxml.jackson.databind.JsonNode jsonNode = objectMapper.readTree(responseBody);
        String accessToken = jsonNode.get("data").get("access_token").asText();

        // When & Then
        mockMvc.perform(get(BASE_URL + "/email/check")
                .header("Authorization", "Bearer " + accessToken)
                .param("email", "exists@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.has_email").value(true));
    }

    @Test
    @DisplayName("이메일 중복 확인 - 존재하지 않음")
    void testCheckEmailNotExists() throws Exception {
        // Given - 사용자 생성 및 로그인해서 토큰 획득
        SignupRequestDto signupRequest = new SignupRequestDto(
                "checker@example.com",
                "Password123",
                "testuser"
        );

        mockMvc.perform(post(BASE_URL + "/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupRequest)));

        LoginRequestDto loginRequest = new LoginRequestDto(
                "checker@example.com",
                "Password123"
        );

        MvcResult loginResult = mockMvc.perform(post(BASE_URL + "/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        String responseBody = loginResult.getResponse().getContentAsString();
        com.fasterxml.jackson.databind.JsonNode jsonNode = objectMapper.readTree(responseBody);
        String accessToken = jsonNode.get("data").get("access_token").asText();

        // When & Then
        mockMvc.perform(get(BASE_URL + "/email/check")
                .header("Authorization", "Bearer " + accessToken)
                .param("email", "notfound@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.has_email").value(false));
    }

    @Test
    @DisplayName("로그인 성공")
    void testLoginSuccess() throws Exception {
        // Given - 사용자 생성
        SignupRequestDto signupRequest = new SignupRequestDto(
                "login@example.com",
                "Password123",
                "testuser"
        );

        mockMvc.perform(post(BASE_URL + "/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupRequest)));

        // 로그인 요청
        LoginRequestDto loginRequest = new LoginRequestDto(
                "login@example.com",
                "Password123"
        );

        // When & Then
        mockMvc.perform(post(BASE_URL + "/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.access_token").exists());
    }

    @Test
    @DisplayName("잘못된 비밀번호로 로그인 실패")
    void testLoginWrongPassword() throws Exception {
        // Given - 사용자 생성
        SignupRequestDto signupRequest = new SignupRequestDto(
                "wrongpass@example.com",
                "Password123",
                "testuser"
        );

        mockMvc.perform(post(BASE_URL + "/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupRequest)));

        // 잘못된 비밀번호로 로그인
        LoginRequestDto loginRequest = new LoginRequestDto(
                "wrongpass@example.com",
                "WrongPassword456"
        );

        // When & Then
        mockMvc.perform(post(BASE_URL + "/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized());
    }
}
