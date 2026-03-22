package com.star.wishhourbe.social;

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
    public User loginOrSignup(String providerUserId, Provider provider, String email) {

        return userSocialRepository
                .findByProviderAndProviderUserId(provider, providerUserId)
                .map(UserSocial::getUser)
                .orElseGet(() -> {

                    String resolvedEmail = (email != null && !email.isBlank())
                            ? email
                            : generateSocialEmail(provider);

                    User user = userRepository.save(
                            User.builder()
                                    .email(resolvedEmail)
                                    .nickname("user")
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