package com.star.wishhourbe.target.dto;

import lombok.Builder;
import lombok.Data;

@Builder
@Data
public class TargetSuggestionResponse {
    Long targetId;
    String name;
    Double score;
}
