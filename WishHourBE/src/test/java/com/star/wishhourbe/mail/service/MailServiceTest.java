//package com.star.wishhourbe.mail.service;
//
//import com.star.wishhourbe.mail.config.SmtpMailProperties;
//import com.star.wishhourbe.mail.exception.MailSendException;
//import com.star.wishhourbe.redis.verificationcode.RedisVerificationCodeStore;
//import jakarta.mail.Session;
//import jakarta.mail.internet.InternetAddress;
//import jakarta.mail.internet.MimeMessage;
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.Test;
//import org.junit.jupiter.api.extension.ExtendWith;
//import org.mockito.ArgumentCaptor;
//import org.mockito.Mock;
//import org.mockito.junit.jupiter.MockitoExtension;
//import org.springframework.mail.MailAuthenticationException;
//import org.springframework.mail.SimpleMailMessage;
//import org.springframework.mail.javamail.JavaMailSender;
//
//import java.util.Properties;
//
//import static org.assertj.core.api.Assertions.assertThat;
//import static org.assertj.core.api.Assertions.assertThatThrownBy;
//import static org.mockito.ArgumentMatchers.any;
//import static org.mockito.Mockito.doThrow;
//import static org.mockito.Mockito.verify;
//import static org.mockito.Mockito.when;
//
//@ExtendWith(MockitoExtension.class)
//class MailServiceTest {
//
//    @Mock
//    private JavaMailSender mailSender;
//
//    @Mock
//    private RedisVerificationCodeStore verificationCodeStore;
//
//    private MailService mailService;
//
//    @BeforeEach
//    void setUp() {
//        SmtpMailProperties properties = new SmtpMailProperties("sender@gmail.com", "WishHour");
//        mailService = new MailService(mailSender, properties, verificationCodeStore);
//    }
//
//    @Test
//    void send_success() {
//        mailService.send("to@example.com", "subject", "body");
//
//        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
//        verify(mailSender).send(captor.capture());
//
//        SimpleMailMessage sent = captor.getValue();
//        assertThat(sent.getTo()).containsExactly("to@example.com");
//        assertThat(sent.getFrom()).isEqualTo("sender@gmail.com");
//        assertThat(sent.getSubject()).isEqualTo("subject");
//        assertThat(sent.getText()).isEqualTo("body");
//    }
//
//    @Test
//    void sendHtml_success() throws Exception {
//        MimeMessage mimeMessage = new MimeMessage(Session.getInstance(new Properties()));
//        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);
//
//        mailService.sendHtml("to@example.com", "subject", "<b>body</b>");
//
//        verify(mailSender).send(mimeMessage);
//        assertThat(mimeMessage.getSubject()).isEqualTo("subject");
//        assertThat(((InternetAddress) mimeMessage.getFrom()[0]).getAddress()).isEqualTo("sender@gmail.com");
//    }
//
//    @Test
//    void sendVerificationCode_success() {
//        mailService.sendVerificationCode("to@example.com", "123456");
//
//        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
//        verify(mailSender).send(captor.capture());
//        assertThat(captor.getValue().getSubject()).contains("verification code");
//        assertThat(captor.getValue().getText()).contains("123456");
//    }
//
//    @Test
//    void send_throwsWhenRecipientIsBlank() {
//        assertThatThrownBy(() -> mailService.send("", "subject", "body"))
//                .isInstanceOf(MailSendException.class)
//                .hasMessageContaining("Recipient email");
//    }
//
//    @Test
//    void send_wrapsMailException() {
//        MailAuthenticationException smtpError = new MailAuthenticationException("auth failed");
//        doThrow(smtpError).when(mailSender).send(any(SimpleMailMessage.class));
//
//        assertThatThrownBy(() -> mailService.send("to@example.com", "subject", "body"))
//                .isInstanceOf(MailSendException.class)
//                .hasCause(smtpError);
//    }
//}
