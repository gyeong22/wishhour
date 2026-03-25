package com.star.wishhourbe.global.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.global.auth.DefaultAuthenticationFilter;
import com.star.wishhourbe.global.auth.jwt.JwtAuthenticationFilter;
import com.star.wishhourbe.global.auth.jwt.JwtExceptionFilter;
import com.star.wishhourbe.global.auth.jwt.JwtUtil;
import com.star.wishhourbe.global.auth.service.RefreshTokenService;
import com.star.wishhourbe.global.auth.service.TokenBlacklistService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.filter.ForwardedHeaderFilter;

import java.io.IOException;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final ObjectMapper objectMapper;
    private final JwtUtil jwtUtil;
    private final CorsConfig corsConfig;
    private final UserDetailsService userDetailsService;
    private final RefreshTokenService refreshTokenService;
    private final TokenBlacklistService tokenBlacklistService;

    @Bean
    public AuthenticationManager authenticationManager() {

        // 데이터베이스에서 사용자 정보를 조회하여 인증하는 방식
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();

        provider.setPasswordEncoder(passwordEncoder());

        // loadUserByUsername(String username) 메서드로 사용자 조회
        provider.setUserDetailsService(userDetailsService);

        return new ProviderManager(provider);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // CORS 설정
                .cors(cors -> cors.configurationSource(corsConfig.corsConfigurationSource()))

                // CSRF 비활성화 (REST API)
                .csrf(csrf -> csrf.disable())

                // 세션 사용 안함 (JWT 사용)
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // Form 로그인 비활성화
                .formLogin(form -> form.disable())

                // HTTP Basic 인증 비활성화
                .httpBasic(basic -> basic.disable())

                // 인증 없이 접근 가능
                .authorizeHttpRequests(authz -> authz

                        // 파비콘
                        .requestMatchers("/favicon.ico").permitAll()
                        // 스프링부트 기본 에러
                        .requestMatchers("/error").permitAll()
                        // Static 파일 (테스트 페이지)
                        .requestMatchers("/", "/index.html", "/*.html", "/*.js", "/*.css").permitAll()
                        // 인증 (로그인, 회원가입, 토큰 갱신)
                        .requestMatchers("/api/v1/auth/login", "/api/v1/auth/signup", "/api/v1/auth/token/refresh").permitAll()
                        // 신고하기, 소원 상세조회는 permitAll 타면 안 됨
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/v1/wishes/realtime").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/v1/wishes/stream").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/v1/wishes/*/reports").authenticated()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/v1/wishes/*").permitAll()
                        .requestMatchers("/api/v1/wishes/**").permitAll()
                        .requestMatchers("/api/stats/**").permitAll()
                        .requestMatchers("/api/v1/stats/**").permitAll()

                        .requestMatchers("/api/v1/support/inquiries").permitAll()

                        // kjs: stats FE에서 category/country 메타 API를 바로 호출할 수 있도록 공개한다.
                        .requestMatchers("/api/v1/categories/**").permitAll()
                        .requestMatchers("/api/v1/country/**").permitAll()
                        .requestMatchers(
                                "/api/v1/auth/login",
                                "/api/v1/auth/signup",
                                "/api/v1/auth/token/refresh",
                                // kjs: 구글 소셜 로그인 엔드포인트 비인증 허용
                                "/api/v1/auth/social/google/**",
                                "/api/v1/auth/email/check",
                                "/api/v1/auth/email-verifications",
                                "/api/v1/auth/email-verifications/confirm",
                                "/api/v1/auth/password-resets/email-verifications",
                                "/api/v1/auth/password-resets/email-verifications/confirm",
                                "/api/v1/users/password/reset",
                                "/api/v1/login/kakao/callback",
                                "/api/v1/login/naver/callback",
                                "/api/v1/login/google/callback",
                                "/api/v1/wishes/ingest"
                        ).permitAll()

                        .requestMatchers(HttpMethod.GET, "/api/v1/events/share-links/*").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/events/*/share-links").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/v1/events").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/events/*").permitAll()
                        // 모니터링 관련
                        .requestMatchers("/actuator/health", "/actuator/info", "/actuator/prometheus").permitAll()

                        // 나머지는 인증 필요
                        .anyRequest().authenticated()
                );



        // JWT 필터 등록
        http // JwtExceptionFilter -> JwtAuthenticationFilter -> DefaultAuthenticationFilter 순서로 작동

                // 토큰이 없다면 AuthenticationManager에게 DB조회를 통한 인증을 위임하여
                // 성공하면 토큰을 반환하고(로그인 처리) 실패하면 예외 발생
                .addFilterBefore(new DefaultAuthenticationFilter(authenticationManager(), jwtUtil, refreshTokenService, objectMapper), UsernamePasswordAuthenticationFilter.class)

                // 토큰이 있으면 검증하고 없으면 DefaultAuthenticationFilter로 전달
                .addFilterBefore(new JwtAuthenticationFilter(jwtUtil, userDetailsService, tokenBlacklistService), DefaultAuthenticationFilter.class)

                // Spring Security 필터에서 발생한 예외를 처리
                .addFilterBefore(new JwtExceptionFilter(objectMapper), JwtAuthenticationFilter.class);


        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }


    // Spring이 X-Forwarded-Proto: https를 읽고
    // HTTPS 요청으로 인식해서 Secure 쿠키를 정상적으로 처리하도록 처리
    @Bean
    public FilterRegistrationBean<ForwardedHeaderFilter> forwardedHeaderFilter() {
        FilterRegistrationBean<ForwardedHeaderFilter> bean = new FilterRegistrationBean<>();
        bean.setFilter(new ForwardedHeaderFilter());
        bean.setOrder(0);
        return bean;
    }


}
