package com.star.wishhourbe.social.repository;


import com.star.wishhourbe.social.entity.Provider;
import com.star.wishhourbe.social.entity.UserSocial;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserSocialRepository extends JpaRepository<UserSocial, Long> {

    @EntityGraph(attributePaths = "user")
    Optional<UserSocial> findByProviderAndProviderUserId(Provider provider, String providerUserId);
}
