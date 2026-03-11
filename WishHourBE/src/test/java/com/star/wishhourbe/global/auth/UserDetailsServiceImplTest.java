package com.star.wishhourbe.global.auth;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.user.entity.User;
import com.star.wishhourbe.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserDetailsServiceImpl 테스트")
class UserDetailsServiceImplTest {

    @Mock
    private UserRepository userRepository;

    private UserDetailsServiceImpl userDetailsService;
    private User testUser;

    @BeforeEach
    void setUp() {
        userDetailsService = new UserDetailsServiceImpl(userRepository);

        testUser = User.builder()
                .email("test@example.com")
                .password("$2a$10$hashedPassword")
                .nickname("testuser")
                .build();
    }

    @Test
    @DisplayName("이메일로 사용자 조회 성공")
    void testLoadUserByUsernameSuccess() {
        // Given
        when(userRepository.findByEmail("test@example.com")).thenReturn(java.util.Optional.of(testUser));

        // When
        UserDetails userDetails = userDetailsService.loadUserByUsername("test@example.com");

        // Then
        assertNotNull(userDetails);
        assertEquals("test@example.com", userDetails.getUsername());
        verify(userRepository).findByEmail("test@example.com");
    }

    @Test
    @DisplayName("존재하지 않는 이메일로 조회 실패")
    void testLoadUserByUsernameNotFound() {
        // Given
        when(userRepository.findByEmail("notfound@example.com")).thenReturn(java.util.Optional.empty());

        // Then
        assertThrows(CustomException.class, () ->
            userDetailsService.loadUserByUsername("notfound@example.com")
        );
        verify(userRepository).findByEmail("notfound@example.com");
    }

    @Test
    @DisplayName("조회한 UserDetails에서 이메일 확인")
    void testUserDetailsEmailMatch() {
        // Given
        when(userRepository.findByEmail("test@example.com")).thenReturn(java.util.Optional.of(testUser));

        // When
        UserDetails userDetails = userDetailsService.loadUserByUsername("test@example.com");

        // Then
        assertEquals(testUser.getEmail(), userDetails.getUsername());
    }

    @Test
    @DisplayName("조회한 UserDetails에서 비밀번호 확인")
    void testUserDetailsPasswordMatch() {
        // Given
        when(userRepository.findByEmail("test@example.com")).thenReturn(java.util.Optional.of(testUser));

        // When
        UserDetails userDetails = userDetailsService.loadUserByUsername("test@example.com");

        // Then
        assertEquals(testUser.getPassword(), userDetails.getPassword());
    }

    @Test
    @DisplayName("UserDetailsImpl이 권한 정보 포함")
    void testUserDetailsContainsAuthorities() {
        // Given
        when(userRepository.findByEmail("test@example.com")).thenReturn(java.util.Optional.of(testUser));

        // When
        UserDetails userDetails = userDetailsService.loadUserByUsername("test@example.com");

        // Then
        assertNotNull(userDetails.getAuthorities());
        assertFalse(userDetails.getAuthorities().isEmpty());
        assertTrue(userDetails.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().contains("USER")));
    }
}
