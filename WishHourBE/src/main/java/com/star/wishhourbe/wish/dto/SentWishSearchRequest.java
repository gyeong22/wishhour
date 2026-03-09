package com.star.wishhourbe.wish.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SentWishSearchRequest {

    private String cursor;
    private int size = 10;
    private String sortField = "createdAt";
    private String keyword;
}
