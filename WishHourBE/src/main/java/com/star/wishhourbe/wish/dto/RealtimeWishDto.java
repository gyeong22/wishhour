package com.star.wishhourbe.wish.dto;

import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.wish.entity.Wish;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
@AllArgsConstructor
public class RealtimeWishDto {
    private Long wishId;
    private String nickname;
    private String content;
    private String countryCode;
    private Instant createdAt;

    // TODO 영은: 닉네임 없어서 익명처리 << 이거 제대로 수정
    public static RealtimeWishDto from(Wish wish) {
        return RealtimeWishDto.builder()
                .wishId(wish.getId())
                .nickname(
                        wish.getNickname() != null ? wish.getNickname() : "닉네임 없어서 익명처리"
                )
                .content(wish.getContent())
                .countryCode(wish.getCountry() != null ? wish.getCountry().getContinent(): null)
                .createdAt(wish.getCreatedAt())
                .build();
    }
}
