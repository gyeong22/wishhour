package com.star.wishhourbe.wish.dto;

import com.star.wishhourbe.wish.entity.RecipientType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class WishCreateRequest {

    @NotNull(message = "작성자 ID는 필수입니다.")
    private Long writerUserId;

    @NotBlank(message = "소원 내용은 비어있을 수 없습니다.")
    @Size(max = 1000, message = "소원 내용은 1000자 이하여야 합니다.")
    private String content;

    @NotNull(message = "수신 타입은 필수입니다.")
    private RecipientType recipientType;

    private Long recipientUserId;

    private Long recipientTargetId;

    private List<Long> keywordIds;
}
