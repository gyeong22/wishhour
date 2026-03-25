package com.star.wishhourbe.wish.dto;

import com.star.wishhourbe.country.entity.Country;
import com.star.wishhourbe.wish.entity.Wish;
import com.star.wishhourbe.wish.entity.WishStatus;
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
    private String country;
    private Instant createdAt;

    // TODO 영은: 닉네임 없어서 익명처리 << 이거 제대로 수정
    public static RealtimeWishDto from(Wish wish) {
        return RealtimeWishDto.builder()
                .wishId(wish.getId())
                .nickname(
                        wish.getNickname() != null ? wish.getNickname() : "닉네임 없어서 익명처리"
                )
                .content(buildPreview(wish.getContent()))
                .country("KR") // TODO countryRepository에서 조회해서 찾기
                .createdAt(wish.getCreatedAt())
                .build();
    }

    public static String buildPreview(String content) {
        if (content.length() <= 50) {
            return content;
        }
        return content.substring(0, 50) + "...";
    }
}
