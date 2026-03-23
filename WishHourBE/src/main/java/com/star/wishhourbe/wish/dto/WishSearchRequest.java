package com.star.wishhourbe.wish.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class WishSearchRequest {

    private int page = 0;
    private int size = 10;
    private String searchField = "content";
    private String keyword;
    private String sortField = "createdAt";
    private String sortType = "DESC";
    private Long countryId;
}
