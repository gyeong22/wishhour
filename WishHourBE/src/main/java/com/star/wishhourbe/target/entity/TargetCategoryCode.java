package com.star.wishhourbe.target.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

// 비유저 소원대상의 카테고리
@Getter
@RequiredArgsConstructor
public enum TargetCategoryCode {
    PERSON("사람"),
    ANIMAL("동물"),
    PLANT_NATURE("식물/자연"),
    COUNTRY_REGION("국가/지역"),
    ORGANIZATION_GROUP("조직/집단"),
    TEAM_SPORTS("팀/스포츠"),
    EARTH_ENVIRONMENT("지구/환경"),
    VIRTUAL_CHARACTER("가상 인물/캐릭터"),
    OBJECT_CONCEPT("사물/개념"),
    ETC("기타");

    private final String label;
}
