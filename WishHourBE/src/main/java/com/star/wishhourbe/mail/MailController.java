package com.star.wishhourbe.mail;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.mail.dto.EmailRequest;
import com.star.wishhourbe.mail.dto.EmailVerificationConfirmRequest;
import com.star.wishhourbe.mail.service.MailService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class MailController {

    private final MailService mailService;


    @PostMapping("/auth/email-verifications")
    public ResponseEntity<ApiResponse<Void>> sendSignupVerificationCode(
            @Valid @RequestBody EmailRequest request
    ) {
        mailService.sendSignupVerificationCode(request.email());
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @PostMapping("/auth/email-verifications/confirm")
    public ResponseEntity<ApiResponse<Void>> confirmSignupVerificationCode(
            @Valid @RequestBody EmailVerificationConfirmRequest request
    ) {
        mailService.verifySignupVerificationCode(request.email(), request.code());
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @PostMapping("/users/me/password-resets/email-verifications")
    public ResponseEntity<ApiResponse<Void>> sendPasswordResetCode(
            @Valid @RequestBody EmailRequest request,
            Principal principal
    ) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication is required");
        }
        mailService.sendPasswordResetCode(request.email());
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
