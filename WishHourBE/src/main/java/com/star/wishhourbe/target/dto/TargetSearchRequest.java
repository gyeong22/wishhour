package com.star.wishhourbe.target.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TargetSearchRequest {

    private int page = 0;
    private int size = 10;
    private String searchField = "name";
    private String keyword;
    private String sortField = "name";
    private String sortType = "ASC";
}