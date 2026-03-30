업데이트: 2026-03-26

# WishHourBE Auth Guide

## 목적

이 문서는 WishHourBE의 인증/인가 코드를 수정하거나 확장할 때 먼저 읽는 기준 문서다.

- 사람과 AI가 같은 맥락으로 작업할 수 있게 현재 구조를 설명한다.
- 로그인, 로그아웃, 회원가입, 토큰 재발급, 인증 필터, CORS, 보안 설정을 한 번에 정리한다.
- 범위는 아래 파일들이다.
  - `src/main/java/com/star/wishhourbe/global/auth/**`
  - `src/main/java/com/star/wishhourbe/global/config/CorsConfig.java`
  - `src/main/java/com/star/wishhourbe/global/config/SecurityConfig.java`

## 한눈에 보는 현재 인증 구조

WishHourBE는 세션 기반 인증이 아니라 JWT 기반 무상태 인증을 사용한다.

- Access Token
  - 로그인 성공 시 응답 본문으로 내려간다.
  - 클라이언트는 이후 요청에서 `Authorization: Bearer {accessToken}` 헤더로 보낸다.
- Refresh Token
  - 로그인 성공 시 `refresh_token` 이름의 쿠키로 내려간다.
  - `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/` 설정이 적용된다.
  - 서버는 Redis에 사용자 이메일 기준으로 저장해두고 재발급 시 대조한다.
- 사용자 식별 기준
  - JWT subject는 `email`이다.
  - `UserDetailsServiceImpl`도 이메일로 사용자를 조회한다.
- 로그아웃 처리
  - Access Token은 블랙리스트에 넣는다.
  - Refresh Token은 Redis에서 삭제한다.

즉, 현재 구조는 아래처럼 이해하면 된다.

1. 로그인 시 DB 인증을 거쳐 Access/Refresh Token을 발급한다.
2. 평소 요청은 Access Token으로 인증한다.
3. Access Token이 만료되면 쿠키의 Refresh Token으로 새 Access Token을 발급한다.
4. 로그아웃하면 기존 Access Token은 즉시 재사용되지 못하도록 블랙리스트 처리한다.

## 파일별 역할

### 보안 설정

| 파일 | 역할 |
|---|---|
| `global/config/SecurityConfig.java` | Spring Security 전체 설정, 인증 매니저 구성, 인가 정책, 필터 체인 등록 |
| `global/config/CorsConfig.java` | 허용 Origin/Method/Header와 Credential 허용 여부 설정 |

### 인증 핵심 클래스

| 파일 | 역할 |
|---|---|
| `global/auth/DefaultAuthenticationFilter.java` | `POST /api/v1/auth/login` 요청을 가로채서 이메일/비밀번호 로그인 처리 |
| `global/auth/UserDetailsImpl.java` | `User` 엔티티를 Spring Security의 `UserDetails`로 감싼 객체 |
| `global/auth/UserDetailsServiceImpl.java` | 이메일로 사용자를 조회해 `UserDetailsImpl` 반환 |

### JWT 관련 클래스

| 파일 | 역할 |
|---|---|
| `global/auth/jwt/JwtAuthenticationFilter.java` | 요청의 Access Token을 검증하고 `SecurityContext`에 인증 정보를 세팅 |
| `global/auth/jwt/JwtExceptionFilter.java` | JWT 검증 과정에서 발생한 예외를 JSON 응답으로 변환 |
| `global/auth/jwt/JwtUtil.java` | Access/Refresh Token 생성, 검증, 남은 만료 시간 계산 |

### 인증 API 진입점

| 파일 | 역할 |
|---|---|
| `global/auth/controller/AuthController.java` | refresh, logout, signup, email check, 회원 탈퇴 엔드포인트 제공 |

주의할 점:

- 로그인 엔드포인트는 `AuthController`에 메서드가 없다.
- `POST /api/v1/auth/login`은 `DefaultAuthenticationFilter`가 직접 처리한다.

### 인증 서비스

| 파일 | 역할 |
|---|---|
| `global/auth/service/AuthService.java` | Access Token 재발급, 로그아웃 처리 |
| `global/auth/service/RefreshTokenService.java` | Refresh Token Redis 저장/조회/삭제 |
| `global/auth/service/TokenBlacklistService.java` | 로그아웃된 Access Token 블랙리스트 관리 |

### 요청/응답 DTO

| 파일 | 역할 |
|---|---|
| `global/auth/request/LoginRequestDto.java` | 로그인 요청 본문 |
| `global/auth/request/SignupRequestDto.java` | 회원가입 요청 본문 |
| `global/auth/request/RefreshTokenRequestDto.java` | Refresh Token 요청 DTO. 현재 컨트롤러에서는 사용하지 않음 |
| `global/auth/response/AccessTokenResponseDto.java` | 재발급된 Access Token 응답 |
| `global/auth/response/EmailCheckResponseDto.java` | 이메일 중복 확인 응답 |

## SecurityConfig 기준 보안 모델

`SecurityConfig`는 아래 원칙으로 동작한다.

- CORS 활성화
- CSRF 비활성화
- 세션 비활성화 (`SessionCreationPolicy.STATELESS`)
- form login 비활성화
- http basic 비활성화
- JWT 필터 기반 인증 사용

### AuthenticationManager 구성

`authenticationManager()`는 수동으로 `DaoAuthenticationProvider`를 만든다.

- `UserDetailsService`: `UserDetailsServiceImpl`
- `PasswordEncoder`: `BCryptPasswordEncoder`

즉, 로그인 시 이메일로 사용자를 조회하고 BCrypt로 비밀번호를 검증하는 전형적인 구조다.

## 필터 체인 순서

실제 등록 순서는 아래로 이해하면 된다.

1. `JwtExceptionFilter`
2. `JwtAuthenticationFilter`
3. `DefaultAuthenticationFilter`
4. `UsernamePasswordAuthenticationFilter`

각 필터의 책임은 다음과 같다.

### 1. JwtExceptionFilter

- 뒤쪽 필터에서 발생한 JWT 관련 예외를 잡는다.
- `ExpiredJwtException`, `MalformedJwtException`, `SignatureException`, `CustomException` 등을 `ApiResponse.fail(...)` 형태의 JSON으로 바꿔 응답한다.

### 2. JwtAuthenticationFilter

- 대부분의 요청에서 `Authorization` 헤더를 읽는다.
- 헤더가 없으면 익명 요청으로 그냥 통과시킨다.
- 헤더는 있는데 `Bearer ` 형식이 아니면 `INVALID_HEADER_ERROR`를 던진다.
- 토큰이 있으면 서명/만료를 검증한다.
- 블랙리스트 여부를 확인한다.
- 토큰 subject(email)로 사용자를 조회한 뒤 `SecurityContext`에 인증 정보를 넣는다.

중요:

- 이 필터는 "헤더가 없으면 바로 401"을 내지 않는다.
- 헤더가 없는 요청을 막을지 말지는 마지막에 `SecurityConfig`의 인가 규칙이 결정한다.
- 따라서 공개 엔드포인트는 토큰 없이 통과할 수 있고, 보호 엔드포인트는 나중에 인증 필요로 막힌다.

### 3. DefaultAuthenticationFilter

- `POST /api/v1/auth/login`만 가로챈다.
- 요청 본문을 `LoginRequestDto`로 읽는다.
- `AuthenticationManager`를 통해 이메일/비밀번호 인증을 수행한다.
- 성공 시 Access Token/Refresh Token을 발급하고 응답을 직접 만든다.

주의:

- 로그인은 컨트롤러가 아니라 필터 레벨에서 끝난다.
- 로그인 성공/실패 응답 형식을 바꾸려면 `AuthController`가 아니라 이 필터를 수정해야 한다.

## CORS와 쿠키 정책

`CorsConfig` 기준 현재 정책은 아래와 같다.

### 허용 Origin

- `http://localhost:5173`
- `http://127.0.0.1:5173`
- `http://localhost:5174`
- `http://127.0.0.1:5174`
- `https://wishhour.org`
- `https://www.wishhour.org`

### 허용 메서드

- `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`

### 허용 헤더

- `Origin`
- `Content-Type`
- `Accept`
- `Authorization`
- `X-Requested-With`
- `RefreshToken`
- `Idempotency-Key`

### 노출 헤더

- `Content-Type`
- `Accept`
- `Authorization`
- `RefreshToken`

### 인증 관련 핵심 포인트

- `allowCredentials(true)`가 켜져 있다.
- 즉, 브라우저에서 Refresh Token 쿠키를 주고받을 수 있게 의도된 설정이다.
- Refresh Token이 쿠키 기반이므로 프론트엔드에서 `credentials` 옵션을 신경 써야 한다.
- 로그인 필터는 Refresh Token 쿠키를 `Secure`로 발급한다.
- `ForwardedHeaderFilter`도 등록되어 있어서 프록시 환경에서 `X-Forwarded-Proto: https` 헤더를 기준으로 HTTPS 요청을 인식할 수 있게 해둔 상태다.

## JWT 설계 상세

`JwtUtil` 기준 현재 토큰 설계는 아래와 같다.

### Access Token

- subject: 사용자 이메일
- claim `type`: `access`
- claim `role`: 사용자 역할 (`USER`, `ADMIN`)

### Refresh Token

- subject: 사용자 이메일
- claim `type`: `refresh`

중요:

- 현재 `JwtAuthenticationFilter`는 토큰의 `type` claim을 검사하지 않는다.
- 즉, 서명과 만료가 유효하고 블랙리스트에 없으면 `refresh` 타입 토큰도 `Authorization` 헤더로 들어왔을 때 인증에 사용될 수 있다.
- auth 로직을 수정하거나 보안을 강화할 때 가장 먼저 검토해야 할 지점 중 하나다.

### 설정 프로퍼티

- `jwt.secret`
- `jwt.access-token-expire-period`
- `jwt.refresh-token-expire-period`

현재 `application-dev.properties`, `application-test.properties` 기준 값은 아래다.

- Access Token: `3600000ms` = 1시간
- Refresh Token: `1209600000ms` = 14일

## Redis 사용 방식

현재 인증 관련 Redis 키는 2종류다.

### 1. Refresh Token 저장

- 키: `refresh:{email}`
- 값: Refresh Token 원문
- TTL: `jwt.refresh-token-expire-period`

용도:

- 재발급 요청 시 쿠키로 들어온 Refresh Token과 Redis 저장값을 비교한다.
- 서버에 저장된 값과 다르면 재사용 또는 위조 가능성으로 보고 거절한다.

### 2. Access Token 블랙리스트

- 키: `blacklist:{token}`
- 값: `"logout"`
- TTL: 해당 Access Token의 남은 만료 시간

용도:

- 로그아웃한 Access Token이 아직 만료되지 않았더라도 재사용되지 못하게 막는다.

## 엔드포인트별 인증 흐름

### 1. 로그인

#### 엔드포인트

- `POST /api/v1/auth/login`

#### 요청 DTO

`LoginRequestDto`

| 필드 | 제약 |
|---|---|
| `email` | `@Email`, `@NotBlank`, `@Size(max = 255)` |
| `password` | `@NotBlank`, `@Size(max = 255)` |

#### 처리 순서

1. `DefaultAuthenticationFilter`가 요청을 받는다.
2. 요청 본문을 `LoginRequestDto`로 역직렬화한다.
3. `UsernamePasswordAuthenticationToken(email, password)`를 만든다.
4. `AuthenticationManager`가 `UserDetailsServiceImpl` + `BCryptPasswordEncoder`로 인증한다.
5. 인증 성공 시 `JwtUtil`로 Access Token과 Refresh Token을 발급한다.
6. `RefreshTokenService`가 Redis에 `refresh:{email}` 키로 Refresh Token을 저장한다.
7. 응답 헤더에 `Set-Cookie: refresh_token=...`를 추가한다.
8. 응답 본문에 Access Token을 넣어 반환한다.

#### 성공 응답 형태

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": null,
  "data": {
    "access_token": "..."
  }
}
```

응답 필드 주의:

- 로그인 성공 응답의 Access Token 키는 `access_token`이다.
- 이 값은 `Map.of("access_token", accessToken)`으로 직접 만들어 내려간다.

#### 실패 처리

- `InternalAuthenticationServiceException`이면 500
- `BadCredentialsException`, `UsernameNotFoundException`이면 401
- 그 외 인증 실패도 401
- 응답은 `ApiResponse.fail(...)` 형식으로 내려간다

### 2. 인증이 필요한 일반 요청

#### 전제

클라이언트는 `Authorization: Bearer {accessToken}` 헤더를 보낸다.

#### 처리 순서

1. `JwtAuthenticationFilter`가 헤더를 읽는다.
2. 헤더가 없으면 익명 요청으로 통과시킨다.
3. 헤더 형식이 잘못되면 예외를 던진다.
4. 토큰을 검증한다.
5. 블랙리스트 여부를 확인한다.
6. email(subject)로 사용자를 다시 조회한다.
7. `SecurityContextHolder`에 인증 정보를 세팅한다.
8. 이후 컨트롤러에서 `@AuthenticationPrincipal UserDetailsImpl`을 사용할 수 있다.

### 3. Access Token 재발급

#### 엔드포인트

- `POST /api/v1/auth/token/refresh`

#### 입력 방식

- 현재는 요청 본문이 아니라 쿠키 `refresh_token`에서 값을 읽는다.
- `AuthController.refresh()`는 `@CookieValue(name = "refresh_token")`를 사용한다.

중요:

- `RefreshTokenRequestDto`는 현재 재발급 API에서 사용되지 않는다.
- 문서나 클라이언트 코드를 볼 때 "refresh를 body로 보내는지, cookie로 보내는지"를 혼동하지 말아야 한다.

#### 처리 순서

1. 컨트롤러가 쿠키에서 Refresh Token을 읽는다.
2. `AuthService.refreshAccessToken()`이 토큰을 검증한다.
3. 토큰 subject(email)를 꺼낸다.
4. Redis의 `refresh:{email}` 값을 조회한다.
5. Redis 저장값과 요청 쿠키 값이 정확히 같은지 비교한다.
6. 사용자 정보를 다시 조회한다.
7. 새 Access Token만 발급해서 반환한다.

응답 필드 주의:

- 재발급 응답은 `AccessTokenResponseDto`를 사용하므로 JSON 필드명이 `accessToken`이다.
- 즉, 로그인 응답의 `access_token`과 재발급 응답의 `accessToken`은 현재 서로 다르다.
- 클라이언트나 AI가 auth 응답을 수정할 때 이 차이를 놓치지 말아야 한다.

#### 현재 구현의 특징

- Refresh Token을 재발급할 때 회전(rotation)하지 않는다.
- 즉, 기존 Refresh Token을 계속 유지하고 Access Token만 새로 만든다.

이 부분을 바꾸려면 최소한 아래를 함께 수정해야 한다.

- `AuthService`
- `RefreshTokenService`
- 로그인 성공 시 쿠키 발급 로직
- 프론트엔드의 토큰 갱신 처리

### 4. 로그아웃

#### 엔드포인트

- `POST /api/v1/auth/logout`

#### 처리 순서

1. 인증된 사용자의 `@AuthenticationPrincipal`에서 이메일을 얻는다.
2. 요청 헤더의 `Authorization`에서 Access Token을 꺼낸다.
3. `AuthService.logout()`이 Access Token을 블랙리스트에 추가한다.
4. 같은 서비스가 Redis의 Refresh Token도 삭제한다.

#### 주의할 점

- 로그아웃 API는 Authorization 헤더가 없으면 `NOT_FOUND_AUTHORIZATION_HEADER`를 던진다.
- 현재 구현은 쿠키 삭제 응답을 따로 내려주지 않는다.
- 즉, 서버 기준으로는 Refresh Token이 Redis에서 사라져 재사용되지 않지만, 브라우저 쿠키 자체를 즉시 지우는 로직은 없다.

### 5. 회원가입

#### 엔드포인트

- `POST /api/v1/auth/signup`

#### 요청 DTO

`SignupRequestDto`

| 필드 | 제약 |
|---|---|
| `email` | `@Email`, `@NotBlank` |
| `password` | 8~20자, 영문+숫자 포함 |
| `nickname` | 2~8자, 영문/숫자/한글만 허용 |

회원가입 처리는 `AuthController`가 `UserService.signup(request)`에 위임한다.

### 6. 이메일 중복 확인

#### 엔드포인트

- `GET /api/v1/auth/email/check?email=...`

#### 응답 DTO

`EmailCheckResponseDto`

- JSON 필드명은 `has_email`

### 7. 회원 탈퇴

#### 엔드포인트

- `DELETE /api/v1/auth/delete`

#### 처리 방식

- 인증된 사용자의 `userId`를 `@AuthenticationPrincipal UserDetailsImpl`에서 꺼내 `UserService.deleteUser(...)`에 전달한다.

## 공개/보호 엔드포인트 이해하기

`SecurityConfig`에는 `permitAll()` 경로가 많이 들어 있다. auth 작업 시 중요한 점은 아래다.

### auth 관련 공개 엔드포인트

- `/api/v1/auth/login`
- `/api/v1/auth/signup`
- `/api/v1/auth/token/refresh`
- `/api/v1/auth/email/check`
- `/api/v1/auth/email-verifications`
- `/api/v1/auth/email-verifications/confirm`
- `/api/v1/auth/password-resets/email-verifications`
- `/api/v1/auth/password-resets/email-verifications/confirm`
- `/api/v1/users/password/reset`
- `/api/v1/auth/social/google/**`
- `/api/v1/login/kakao/callback`
- `/api/v1/login/naver/callback`
- `/api/v1/login/google/callback`

### auth 관련 보호 엔드포인트

- `/api/v1/auth/logout`
- `/api/v1/auth/delete`

둘 다 `anyRequest().authenticated()`의 영향을 받는 보호 엔드포인트다.

## 이 프로젝트에서 특히 주의할 구조적 포인트

### 1. 로그인 URL은 컨트롤러에 없어도 정상이다

이 프로젝트는 로그인 엔드포인트를 커스텀 필터에서 처리한다.

- 컨트롤러에 없다고 해서 미구현이 아니다.
- 로그인 관련 수정은 `DefaultAuthenticationFilter`를 먼저 봐야 한다.

### 2. permitAll 경로와 JWT skip 경로가 완전히 같은 목록은 아니다

`SecurityConfig`의 공개 경로 목록과 `JwtAuthenticationFilter`의 skip 목록은 목적이 다르다.

- `permitAll`: 인가 단계에서 인증 없이 접근 가능하게 하는 설정
- skip 목록: JWT 검증 자체를 건너뛰게 하는 설정

실무적으로는 아래처럼 이해하면 된다.

- 공개 엔드포인트를 추가할 때는 먼저 `SecurityConfig`를 봐야 한다.
- 해당 엔드포인트가 JWT 헤더 검증도 완전히 우회해야 한다면 `JwtAuthenticationFilter` skip 목록도 같이 검토해야 한다.

예를 들어,

- 공개 API라도 클라이언트가 이상한 `Authorization` 헤더를 보내면 현재 구조에서는 `JwtAuthenticationFilter`가 예외를 낼 수 있다.
- 그래서 "무조건 익명 공개로 동작해야 하는 엔드포인트"는 skip 목록 추가 여부를 같이 판단해야 한다.

### 3. SecurityConfig에 공개 경로가 중복되어 있다

`/api/v1/auth/login`, `/api/v1/auth/signup`, `/api/v1/auth/token/refresh` 같은 경로는 여러 블록에 중복 기재되어 있다.

- 새 경로를 추가하거나 정리할 때 한 군데만 수정했다고 끝났다고 생각하면 안 된다.
- auth 정책 변경 시 `SecurityConfig` 전체를 한 번 훑어야 한다.

### 4. JwtAuthenticationFilter 안에 사용되지 않는 지역 변수가 있다

`isWishReportRequest`, `isWishDetailRequest`는 현재 선언만 되고 로직에 사용되지 않는다.

- 기능상 의미가 남아 있는지 확인 후 정리 후보로 볼 수 있다.
- 단, 정리할 때는 실제 인가 정책이 `SecurityConfig`에서 어떻게 처리되는지 먼저 확인해야 한다.

### 5. RefreshTokenRequestDto는 현재 미사용이다

- 코드만 보면 Refresh Token을 body로 받는 구조처럼 보일 수 있다.
- 실제 운영 흐름은 쿠키 기반이다.
- 이 DTO를 계속 유지할지, 제거할지, 추후 다른 API에서 사용할지 판단이 필요하다.

### 6. 로그인 응답과 재발급 응답의 필드명이 다르다

- 로그인: `access_token`
- 재발급: `accessToken`

프론트엔드와 API 문서가 이 차이를 모르고 있으면 바로 오류가 난다.

### 7. 현재 필터는 access/refresh 토큰 타입을 구분하지 않는다

- `JwtUtil`은 토큰에 `type` claim을 넣지만, `JwtAuthenticationFilter`는 이를 검사하지 않는다.
- 그래서 리팩토링이나 보안 개선을 할 때는 `validateToken()` 이후 `claims.get("type")` 검증이 필요한지 반드시 검토해야 한다.

## 작업할 때의 체크리스트

### 공개 엔드포인트를 새로 추가할 때

1. `SecurityConfig`에 `permitAll()`이 필요한지 확인한다.
2. `JwtAuthenticationFilter` skip 목록도 필요한지 판단한다.
3. CORS 허용 헤더/쿠키 전송 정책이 추가로 필요한지 본다.

### 로그인 응답을 바꿀 때

1. `AuthController`가 아니라 `DefaultAuthenticationFilter`를 수정한다.
2. Access Token 응답 필드명과 Refresh Token 쿠키 정책을 같이 확인한다.
3. 프론트엔드가 기대하는 응답 래퍼(`ApiResponse`) 형식을 깨지 않는지 확인한다.

### Refresh Token 정책을 바꿀 때

1. 쿠키 이름 `refresh_token`을 유지할지 결정한다.
2. Redis 키 정책 `refresh:{email}`을 유지할지 결정한다.
3. 재발급 시 rotation을 도입할지 결정한다.
4. 로그인, 재발급, 로그아웃 흐름을 한 번에 점검한다.

### 토큰 claim을 바꿀 때

1. `JwtUtil.generateAccessToken()`, `generateRefreshToken()`를 함께 확인한다.
2. subject를 email 외 값으로 바꾸면 `UserDetailsServiceImpl`와 토큰 해석 로직도 같이 수정해야 한다.
3. role claim 사용처가 있는지 확인하고 변경한다.

### 로그아웃 정책을 바꿀 때

1. 블랙리스트 TTL이 Access Token 남은 만료 시간과 맞는지 확인한다.
2. Redis에서 Refresh Token 삭제가 계속 필요한지 확인한다.
3. 클라이언트 쿠키 삭제까지 서버가 책임질지 정책을 정한다.

## 빠른 참조

### 지금 auth 작업을 시작한다면 먼저 볼 파일

1. `global/config/SecurityConfig.java`
2. `global/auth/jwt/JwtAuthenticationFilter.java`
3. `global/auth/DefaultAuthenticationFilter.java`
4. `global/auth/service/AuthService.java`
5. `global/auth/jwt/JwtUtil.java`

### 지금 구조의 핵심 문장 5개

- 로그인은 컨트롤러가 아니라 필터가 처리한다.
- Access Token은 응답 본문, Refresh Token은 HttpOnly 쿠키로 내려간다.
- Refresh Token은 Redis의 `refresh:{email}`에 저장된다.
- 로그아웃한 Access Token은 Redis 블랙리스트로 막는다.
- 공개 경로 정책과 JWT skip 정책은 별개이므로 둘 다 확인해야 한다.
