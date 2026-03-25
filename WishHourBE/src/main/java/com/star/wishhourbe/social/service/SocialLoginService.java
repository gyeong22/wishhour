package com.star.wishhourbe.social.service;

import com.star.wishhourbe.social.entity.Provider;
import com.star.wishhourbe.social.repository.UserSocialRepository;
import com.star.wishhourbe.social.entity.UserSocial;
import com.star.wishhourbe.user.entity.Role;
import com.star.wishhourbe.user.entity.User;
import com.star.wishhourbe.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SocialLoginService {

    private final UserRepository userRepository;
    private final UserSocialRepository userSocialRepository;

    @Transactional
    public User loginOrSignup(String providerUserId, Provider provider, String email, String nickname) {

        return userSocialRepository
                .findByProviderAndProviderUserId(provider, providerUserId)
                .map(userSocial -> {
                    User user = userSocial.getUser();
                    // Transaction 안에서 필요한 필드를 초기화해 컨트롤러 구간에서 Lazy 예외를 방지
                    user.getEmail();
                    user.getRole();
                    return user;
                })
                .orElseGet(() -> {

                    String resolvedEmail = (email != null && !email.isBlank())
                            ? email
                            : generateSocialEmail(provider);

                    String resolvedNickname = (nickname != null && !nickname.isBlank())
                            ? nickname
                            : "user";

                    User user = userRepository.save(
                            User.builder()
                                    .email(resolvedEmail)
                                    .nickname(resolvedNickname)
                                    .role(Role.USER)
                                    .build()
                    );

                    userSocialRepository.save(
                            UserSocial.builder()
                                    .user(user)
                                    .provider(provider)
                                    .providerUserId(providerUserId)
                                    .build()
                    );

                    return user;
                });
    }

    private String generateSocialEmail(Provider provider) {
        return "social_" + UUID.randomUUID() + "@" + provider.name().toLowerCase() + ".local";
    }
}
