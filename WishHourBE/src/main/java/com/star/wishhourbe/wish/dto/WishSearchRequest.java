package com.star.wishhourbe.wish.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class WishSearchRequest {

    private String cursor;
    private int size = 10;
    private String searchField = "content";
    private String keyword;
    private String sortField = "createdAt";
    private String sortType = "DESC";
    private Long countryId;
}
