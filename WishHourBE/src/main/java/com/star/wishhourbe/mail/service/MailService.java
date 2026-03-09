package com.star.wishhourbe.mail.service;

import com.star.wishhourbe.mail.config.SmtpMailProperties;
import com.star.wishhourbe.mail.exception.MailSendException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class MailService {

    private static final String VERIFICATION_SUBJECT = "WishHour verification code";
    private static final String PASSWORD_RESET_SUBJECT = "WishHour password reset code";

    private final JavaMailSender mailSender;
    private final SmtpMailProperties mailProperties;

    public void send(String to, String subject, String body) {
        validate(to, subject, body);
        try {
            SimpleMailMessage simple = new SimpleMailMessage();
            simple.setTo(to);
            simple.setFrom(mailProperties.from());
            simple.setSubject(subject);
            simple.setText(body);
            mailSender.send(simple);
        } catch (MailException e) {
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
        sendVerificationCode(email, generateSixDigitCode());
    }

    public void sendPasswordResetCode(String email) {
        String code = generateSixDigitCode();
        String body = "Your password reset code is [" + code + "].";
        send(email, PASSWORD_RESET_SUBJECT, body);
    }

    private String generateSixDigitCode() {
        int code = ThreadLocalRandom.current().nextInt(100000, 1000000);
        return Integer.toString(code);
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
