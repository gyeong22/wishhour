package com.star.wishhourbe.mail.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.mail.config.SmtpMailProperties;
import com.star.wishhourbe.mail.exception.MailSendException;
import com.star.wishhourbe.redis.service.RedisService;
import com.star.wishhourbe.user.service.UserService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Locale;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

@Service
@Slf4j
@RequiredArgsConstructor
public class MailService {

    private static final String VERIFICATION_SUBJECT = "WishHour verification code";
    private static final String PASSWORD_RESET_SUBJECT = "WishHour password reset code";
    private static final String PURPOSE_SIGNUP = "signup";
    private static final String PURPOSE_PASSWORD_RESET = "password-reset";

    private final JavaMailSender mailSender;
    private final SmtpMailProperties mailProperties;
    private final RedisService redisService;

    private final UserService userService;

    @Value("${app.redis.verification-code.key-prefix:auth:email-code}")
    private String verificationCodeKeyPrefix;

    @Value("${app.redis.verification-code.ttl-seconds:300}")
    private long verificationCodeTtlSeconds;

    @Value("${app.redis.verification-code.resend-cooldown-seconds:60}")
    private long resendCooldownSeconds;

    public void send(String to, String subject, String body) {
        validate(to, subject, body);
        try {
            SimpleMailMessage simple = new SimpleMailMessage();
            simple.setTo(to);
            simple.setFrom(mailProperties.from());
            simple.setSubject(subject);
            simple.setText(body);
            mailSender.send(simple);
            log.info("mail.smtp.send.success to={} subject={}", to, subject);
        } catch (MailException e) {
            log.warn("mail.smtp.send.fail to={} subject={} reason={}", to, subject, e.getMessage());
            throw new MailSendException("Failed to send email via SMTP", e);
        }
    }

    public void sendHtml(String to, String subject, String htmlBody) {
        validate(to, subject, htmlBody);
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            helper.setFrom(resolveFromAddress());
            mailSender.send(mimeMessage);
        } catch (MessagingException | MailException | UnsupportedEncodingException e) {
            throw new MailSendException("Failed to send HTML email via SMTP", e);
        }
    }

    public void sendVerificationCode(String to, String verificationCode) {
        String body = "Your verification code is [" + verificationCode + "].";
        send(to, VERIFICATION_SUBJECT, body);
    }

    public void sendSignupVerificationCode(String email) {
        String normalizedEmail = normalizeEmail(email);
        if (!redisService.saveIfAbsent(cooldownKey(PURPOSE_SIGNUP, normalizedEmail), "1", Duration.ofSeconds(resendCooldownSeconds))) {
            throw new CustomException(ErrorCode.EMAIL_VERIFICATION_TOO_MANY_REQUESTS);
        }

        String code = generateSixDigitCode();
        redisService.save(codeKey(PURPOSE_SIGNUP, normalizedEmail), code, Duration.ofSeconds(verificationCodeTtlSeconds));
        try {
            sendVerificationCode(normalizedEmail, code);
        } catch (MailSendException e) {
            redisService.delete(codeKey(PURPOSE_SIGNUP, normalizedEmail));
            redisService.delete(cooldownKey(PURPOSE_SIGNUP, normalizedEmail));
            throw e;
        }
    }

    public void verifySignupVerificationCode(String email, String code) {
        verifyVerificationCode(PURPOSE_SIGNUP, email, code);
    }

    public void verifyPasswordResetCode(String email, String code) {
        verifyVerificationCode(PURPOSE_PASSWORD_RESET, email, code);
    }

    public void sendPasswordResetCode(String email) {
        String normalizedEmail = normalizeEmail(email);

        if (!userService.checkEmailExists(normalizedEmail).isHasEmail()) {
            throw new CustomException(ErrorCode.USER_NOT_FOUND);
        }

        String code = generateSixDigitCode();
        redisService.save(codeKey(PURPOSE_PASSWORD_RESET, normalizedEmail), code, Duration.ofSeconds(verificationCodeTtlSeconds));
        String body = "Your password reset code is [" + code + "].";
        try {
            send(normalizedEmail, PASSWORD_RESET_SUBJECT, body);
        } catch (MailSendException e) {
            redisService.delete(codeKey(PURPOSE_PASSWORD_RESET, normalizedEmail));
            throw e;
        }
    }

    private void verifyVerificationCode(String purpose, String email, String code) {
        String normalizedEmail = normalizeEmail(email);
        Optional<String> savedCode = redisService.get(codeKey(purpose, normalizedEmail));
        if (savedCode.isEmpty()) {
            throw new CustomException(ErrorCode.EMAIL_VERIFICATION_CODE_EXPIRED);
        }
        if (!savedCode.get().equals(code)) {
            throw new CustomException(ErrorCode.EMAIL_VERIFICATION_CODE_INVALID);
        }
        redisService.delete(codeKey(purpose, normalizedEmail));
    }

    private String generateSixDigitCode() {
        int code = ThreadLocalRandom.current().nextInt(100000, 1000000);
        return Integer.toString(code);
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private String codeKey(String purpose, String email) {
        return verificationCodeKeyPrefix + ":" + normalizePurpose(purpose) + ":" + email;
    }

    private String cooldownKey(String purpose, String email) {
        return verificationCodeKeyPrefix + ":cooldown:" + normalizePurpose(purpose) + ":" + email;
    }

    private String normalizePurpose(String purpose) {
        return purpose == null ? "unknown" : purpose.trim().toLowerCase(Locale.ROOT);
    }

    private InternetAddress resolveFromAddress() throws MessagingException, UnsupportedEncodingException {
        String from = mailProperties.from();
        String fromName = mailProperties.fromName();
        if (StringUtils.hasText(fromName)) {
            return new InternetAddress(from, fromName, StandardCharsets.UTF_8.name());
        }
        return new InternetAddress(from);
    }

    private void validate(String to, String subject, String body) {
        if (!StringUtils.hasText(to)) {
            throw new MailSendException("Recipient email (to) is required");
        }
        if (!StringUtils.hasText(subject)) {
            throw new MailSendException("Mail subject is required");
        }
        if (!StringUtils.hasText(body)) {
            throw new MailSendException("Mail body is required");
        }
        if (!StringUtils.hasText(mailProperties.from())) {
            throw new MailSendException("app.mail.from must be configured");
        }
    }

}
