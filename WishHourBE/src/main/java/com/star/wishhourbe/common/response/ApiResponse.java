package com.star.wishhourbe.common.response;

import com.star.wishhourbe.common.exception.CustomException;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ApiResponse<T> {

    private boolean success;   // 비즈니스 성공 여부
    private String code;       // SUCCESS, UNAUTHORIZED, NOT_FOUND 등
    private String message;    // 사용자/프론트용 메시지
    private T data;            // 실제 응답 데이터

    // 성공 응답 (데이터만)
    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(true, "SUCCESS", null, data);
    }

    // 성공 응답 (메시지 + 데이터)
    public static <T> ApiResponse<T> success(String message, T data) {
        return new ApiResponse<>(true, "SUCCESS", message, data);
    }

    // 성공 응답 (데이터 없음)
    public static ApiResponse<Void> successWithoutData(String message) {
        return new ApiResponse<>(true, "SUCCESS", message, null);
    }

    // 실패 응답
    public static ApiResponse<Void> fail(String code, String message) {
        return new ApiResponse<>(false, code, message, null);
    }

    public static ApiResponse<Object> fail(final CustomException error) {
        return new ApiResponse<>(false, error.getErrorCode().getCode(), error.getMessage(), null);
    }

}
