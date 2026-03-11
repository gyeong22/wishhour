package com.star.wishhourbe.wish.dto;

import com.star.wishhourbe.wish.entity.Wish;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

@Getter
@AllArgsConstructor
public class SentWishDto {

    private Long wishId;
    private Long countryId;
    private String content;
    private String status;
    private Instant createdAt;

    public static SentWishDto from(Wish wish) {
        return new SentWishDto(
                wish.getId(),
                wish.getCountry() != null ? wish.getCountry().getId() : null,
                wish.getContent(),
                wish.getStatus().name(),
                wish.getCreatedAt()
        );
    }
}
