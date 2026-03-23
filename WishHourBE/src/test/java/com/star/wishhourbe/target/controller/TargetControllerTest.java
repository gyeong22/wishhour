package com.star.wishhourbe.target.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.exception.GlobalExceptionHandler;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.target.dto.TargetCreateRequest;
import com.star.wishhourbe.target.dto.TargetDetailResponse;
import com.star.wishhourbe.target.dto.TargetDto;
import com.star.wishhourbe.target.dto.TargetUpdateRequest;
import com.star.wishhourbe.target.service.TargetService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
@DisplayName("TargetController")
class TargetControllerTest {

    @Mock
    private TargetService targetService;

    @InjectMocks
    private TargetController targetController;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    private static final String URL = "/api/v1/wishes/targets";

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        mockMvc = MockMvcBuilders.standaloneSetup(targetController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void create_success() throws Exception {
        TargetCreateRequest request = new TargetCreateRequest();
        request.setName("tree");

        when(targetService.createTarget(any())).thenReturn(10L);

        mockMvc.perform(post(URL)
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.targetId").value(10))
                .andDo(print());
    }

    @Test
    void get_by_id_success() throws Exception {
        when(targetService.getTarget(10L)).thenReturn(new TargetDetailResponse(10L, "tree"));

        mockMvc.perform(get(URL + "/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.targetId").value(10))
                .andDo(print());
    }

    @Test
    void get_by_name_success() throws Exception {
        OffsetPageResponse<TargetDetailResponse> response = OffsetPageResponse.from(
                new PageImpl<>(
                        List.of(new TargetDetailResponse(10L, "pear"), new TargetDetailResponse(11L, "pear")),
                        PageRequest.of(0, 10),
                        2
                )
        );
        when(targetService.getTargetByName(eq("pear"), eq(0), eq(10))).thenReturn(response);

        mockMvc.perform(get(URL).param("name", "pear"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content.length()").value(2))
                .andExpect(jsonPath("$.data.content[0].targetId").value(10))
                .andExpect(jsonPath("$.data.content[1].targetId").value(11))
                .andExpect(jsonPath("$.data.hasNext").value(false))
                .andDo(print());
    }

    @Test
    void update_success() throws Exception {
        TargetUpdateRequest request = new TargetUpdateRequest();
        request.setName("sea");

        when(targetService.updateTarget(eq(10L), any()))
                .thenReturn(new TargetDetailResponse(10L, "sea"));

        mockMvc.perform(patch(URL + "/10")
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.targetId").value(10))
                .andDo(print());
    }

    @Test
    void delete_success() throws Exception {
        mockMvc.perform(delete(URL + "/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andDo(print());
    }

    @Test
    void search_success() throws Exception {
        OffsetPageResponse<TargetDto> response = OffsetPageResponse.from(
                new PageImpl<>(
                        List.of(new TargetDto(12L, "pear")),
                        PageRequest.of(0, 10),
                        1
                )
        );
        when(targetService.searchTargets(any())).thenReturn(response);

        mockMvc.perform(get(URL).param("keyword", "pe"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content.length()").value(1))
                .andDo(print());
    }

    @Test
    void get_not_found() throws Exception {
        when(targetService.getTarget(999L)).thenThrow(new CustomException(ErrorCode.TARGET_NOT_FOUND));

        mockMvc.perform(get(URL + "/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("TARGET_NOT_FOUND"))
                .andDo(print());
    }
}