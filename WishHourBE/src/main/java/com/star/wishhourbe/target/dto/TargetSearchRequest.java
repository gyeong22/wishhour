package com.star.wishhourbe.target.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TargetSearchRequest {

    private String cursor;
    private int size = 10;
    private String searchField = "name";
    private String keyword;
    private String sortField = "name";
    private String sortType = "ASC";
}