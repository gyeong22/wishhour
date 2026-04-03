package com.star.wishhourbe.common.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.graphql.GraphQlProperties;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {

    // 공통
    NOT_FOUND(HttpStatus.NOT_FOUND, "NOT_FOUND", "존재하지 않는 리소스입니다."),
    INVALID_INPUT(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "잘못된 요청입니다."),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "인증이 필요합니다."),
    FORBIDDEN(HttpStatus.FORBIDDEN, "FORBIDDEN", "접근 권한이 없습니다."),
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_SERVER_ERROR", "서버 오류입니다."),
    INVALID_HEADER_ERROR(HttpStatus.BAD_REQUEST, "INVALID_HEADER","유효하지 않은 헤더입니다."),

    // Recipient
    INVALID_RECIPIENT_TYPE(HttpStatus.BAD_REQUEST, "INVALID_RECIPIENT_TYPE", "recipientType이 올바르지 않습니다."),
    RECIPIENT_TYPE_REQUIRED(HttpStatus.BAD_REQUEST, "RECIPIENT_TYPE_REQUIRED", "recipientType이 필요합니다."),
    RECIPIENT_USER_ID_REQUIRED(HttpStatus.BAD_REQUEST, "RECIPIENT_USER_ID_REQUIRED", "USER 타입일 경우 recipientUserId가 필요합니다."),
    RECIPIENT_TARGET_ID_REQUIRED(HttpStatus.BAD_REQUEST, "RECIPIENT_TARGET_ID_REQUIRED", "NON_USER 타입일 경우 recipientTargetId가 필요합니다."),

    // 소원
    WISH_CONTENT_EMPTY(HttpStatus.BAD_REQUEST, "WISH_CONTENT_EMPTY", "소원 내용이 비어 있습니다."),
    WISH_CONTENT_TOO_LONG(HttpStatus.BAD_REQUEST, "WISH_CONTENT_TOO_LONG", "소원 길이가 제한을 초과했습니다."),
    WISH_SELF_NOT_ALLOWED(HttpStatus.BAD_REQUEST, "WISH_SELF_NOT_ALLOWED", "본인에게 소원을 등록할 수 없습니다."),
    WISH_NOT_FOUND(HttpStatus.NOT_FOUND, "WISH_NOT_FOUND", "존재하지 않는 소원입니다."),
    WISH_CONTAINS_PROFANITY(HttpStatus.BAD_REQUEST, "WISH_CONTAINS_PROFANITY", "비속어가 포함된 소원입니다."),
    WISH_DELETED(HttpStatus.GONE, "WISH_DELETED", "삭제된 소원입니다."),
    WISH_ANONYMOUS_NOT_ALLOWED(HttpStatus.BAD_REQUEST, "WISH_ANONYMOUS_NOT_ALLOWED","해당 사용자는 익명 소원을 받지 않도록 설정했습니다."),
    WISH_DUPLICATE(HttpStatus.TOO_MANY_REQUESTS, "WISH_DUPLICATE", "동일한 소원을 너무 빠르게 다시 보낼 수 없습니다."),
    // 공유 링크
    SHARE_LINK_EXPIRED(HttpStatus.GONE, "SHARE_LINK_EXPIRED", "만료된 링크입니다."),
    SHARE_LINK_NOT_FOUND(HttpStatus.NOT_FOUND, "SHARE_LINK_NOT_FOUND", "존재하지 않는 링크입니다."),
    SHARE_LINK_INACTIVE(HttpStatus.GONE, "SHARE_LINK_INACTIVE", "삭제된 링크입니다."),

    // 이벤트
    EVENT_NOT_FOUND(HttpStatus.NOT_FOUND, "EVENT_NOT_FOUND", "존재하지 않는 이벤트입니다"),
    // 유저
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "존재하지 않는 사용자입니다."),
    DUPLICATED_USER(HttpStatus.CONFLICT, "DUPLICATED_USER", "이미 존재하는 사용자입니다."),

    // Target 검색
    INVALID_KEYWORD(HttpStatus.BAD_REQUEST, "INVALID_KEYWORD", "검색 키워드는 필수입니다."),
    INVALID_CURSOR(HttpStatus.BAD_REQUEST, "INVALID_CURSOR", "커서 형식이 올바르지 않습니다."),
    INVALID_SORT_FIELD(HttpStatus.BAD_REQUEST, "INVALID_SORT_FIELD", "정렬 필드가 허용 범위를 벗어났습니다."),
    INVALID_SEARCH_FIELD(HttpStatus.BAD_REQUEST, "INVALID_SEARCH_FIELD", "검색 필드가 허용 범위를 벗어났습니다."),
    INVALID_SORT_TYPE(HttpStatus.BAD_REQUEST, "INVALID_SORT_TYPE", "정렬 방식이 허용 범위를 벗어났습니다."),
    INVALID_SIZE(HttpStatus.BAD_REQUEST, "INVALID_SIZE", "페이지 크기가 허용 범위를 벗어났습니다."),

    // 페이지네이션
    INVALID_PAGE(HttpStatus.BAD_REQUEST, "INVALID_PAGE", "페이지 번호가 올바르지 않습니다."),

    // 도메인 조회
    COUNTRY_NOT_FOUND(HttpStatus.NOT_FOUND, "COUNTRY_NOT_FOUND", "존재하지 않는 국가입니다."),
    TARGET_NOT_FOUND(HttpStatus.NOT_FOUND, "TARGET_NOT_FOUND", "존재하지 않는 대상입니다."),
    DUPLICATED_TARGET(HttpStatus.CONFLICT, "DUPLICATED_TARGET", "이미 존재하는 대상입니다."),
    TARGET_IN_USE(HttpStatus.CONFLICT, "TARGET_IN_USE", "소원에서 사용 중인 대상은 삭제할 수 없습니다."),
    KEYWORD_NOT_FOUND(HttpStatus.NOT_FOUND, "KEYWORD_NOT_FOUND", "존재하지 않는 키워드입니다."),

    // JWT
    EXPIRED_TOKEN(HttpStatus.UNAUTHORIZED, "EXPIRED_TOKEN", "만료된 토큰입니다."),
    INVALID_TOKEN(HttpStatus.UNAUTHORIZED, "INVALID_TOKEN", "유효하지 않은 토큰입니다."),
    MALFORMED_TOKEN(HttpStatus.UNAUTHORIZED, "MALFORMED_TOKEN", "형식이 잘못된 토큰입니다."),
    UNSUPPORTED_TOKEN(HttpStatus.UNAUTHORIZED, "UNSUPPORTED_TOKEN", "지원하지 않는 토큰입니다."),
    INVALID_SIGNATURE(HttpStatus.UNAUTHORIZED, "INVALID_SIGNATURE", "토큰 서명이 유효하지 않습니다."),
    INVALID_TOKEN_TYPE(HttpStatus.UNAUTHORIZED, "INVALID_TOKEN_TYPE", "잘못된 토큰 타입입니다."),

    // 인증, 인가, jwt
    NOT_FOUND_AUTHORIZATION_HEADER(HttpStatus.UNAUTHORIZED, "NOT_FOUND_AUTHORIZATION_HEADER", "Authorization 헤더가 존재하지 않습니다."),
    UNAUTHORIZED_USER(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED_USER", "인증되지 않은 사용자입니다."),
    FAILURE_LOGIN(HttpStatus.UNAUTHORIZED, "FAILURE_LOGIN", "잘못된 아이디 또는 비밀번호입니다."),
    PASSWORD_MISMATCH(HttpStatus.UNAUTHORIZED, "PASSWORD_MISMATCH", "비밀번호가 일치하지 않습니다."),
    EXPIRED_TOKEN_ERROR(HttpStatus.UNAUTHORIZED, "EXPIRED_TOKEN_ERROR", "만료된 토큰입니다."),
    INVALID_TOKEN_ERROR(HttpStatus.UNAUTHORIZED, "INVALID_TOKEN_ERROR", "유효하지 않은 토큰입니다."),
    TOKEN_MALFORMED_ERROR(HttpStatus.UNAUTHORIZED, "TOKEN_MALFORMED_ERROR", "토큰이 올바르지 않습니다."),
    TOKEN_TYPE_ERROR(HttpStatus.UNAUTHORIZED, "TOKEN_TYPE_ERROR", "토큰 타입이 일치하지 않거나 비어있습니다."),
    TOKEN_UNSUPPORTED_ERROR(HttpStatus.UNAUTHORIZED, "TOKEN_UNSUPPORTED_ERROR", "지원하지 않는 토큰입니다."),
    TOKEN_GENERATION_ERROR(HttpStatus.UNAUTHORIZED, "TOKEN_GENERATION_ERROR", "토큰 생성에 실패하였습니다."),
    TOKEN_UNKNOWN_ERROR(HttpStatus.UNAUTHORIZED, "TOKEN_UNKNOWN_ERROR", "알 수 없는 토큰입니다."),
    TOKEN_BLACKLISTED(HttpStatus.UNAUTHORIZED, "TOKEN_BLACKLISTED", "로그아웃된 토큰입니다."),
    INVALID_REFRESH_TOKEN(HttpStatus.UNAUTHORIZED, "INVALID_REFRESH_TOKEN", "유효하지 않은 Refresh Token입니다."),
    REFRESH_TOKEN_NOT_FOUND(HttpStatus.UNAUTHORIZED, "REFRESH_TOKEN_NOT_FOUND", "Refresh Token을 찾을 수 없습니다."),

    // 신고
    REPORT_NOT_FOUND(HttpStatus.NOT_FOUND, "REPORT_NOT_FOUND", "신고id를 찾을 수 없습니다."),
    CANNOT_REPORT_OWN_WISH(HttpStatus.BAD_REQUEST, "CANNOT_REPORT_OWN_WISH", "본인 소원은 신고할 수 없습니다."),
    ALREADY_REPORTED(HttpStatus.CONFLICT, "ALREADY_REPORTED", "이미 신고한 소원입니다."),
    WISH_NOT_REPORTABLE(HttpStatus.BAD_REQUEST, "WISH_NOT_REPORTABLE", "신고할 수 없는 소원입니다."),
    DETAIL_REASON_REQUIRED(HttpStatus.BAD_REQUEST, "DETAIL_REASON_REQUIRED", "기타 신고 사유는 상세 내용을 입력해야 합니다."),


    EMAIL_VERIFICATION_CODE_INVALID(HttpStatus.BAD_REQUEST, "EMAIL_VERIFICATION_CODE_INVALID", "인증코드가 올바르지 않습니다."),
    EMAIL_VERIFICATION_CODE_EXPIRED(HttpStatus.BAD_REQUEST, "EMAIL_VERIFICATION_CODE_EXPIRED", "인증코드가 만료되었습니다."),
    EMAIL_VERIFICATION_TOO_MANY_REQUESTS(HttpStatus.TOO_MANY_REQUESTS, "EMAIL_VERIFICATION_TOO_MANY_REQUESTS", "인증코드 재요청은 잠시 후 다시 시도해주세요."),

    SAME_AS_OLD_PASSWORD(HttpStatus.BAD_REQUEST, "SAME_AS_OLD_PASSWORD", "기존 비밀번호와 동일한 비밀번호로 변경할 수 없습니다.");

    private final HttpStatus status;
    private final String code;
    private final String message;
}
