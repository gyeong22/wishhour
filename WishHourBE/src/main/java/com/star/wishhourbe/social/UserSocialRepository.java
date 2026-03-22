package com.star.wishhourbe.social;


import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserSocialRepository extends JpaRepository<UserSocial, Long> {

    Optional<UserSocial> findByProviderAndProviderUserId(Provider provider, String providerUserId);
}