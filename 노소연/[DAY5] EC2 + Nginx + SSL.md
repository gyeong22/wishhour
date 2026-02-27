# 인프라 담당이 해야할 일

이번 프로젝트에서 인프라를 맡게 되었다. 처음 맡은 역할을 잘 수행하기 위해 사전 지식을 습득하고자 한다.

## 인프라의 본질은

서비스를 안정적으로, 확장 가능하게, 안전하게 운영하는 구조를 설계하는 것이다.
다루는 영역을 정리해보면 아래와 같다.

- 컴퓨팅 자원 관리
- 네트워크 설계
- 보안 설계
- 배포 자동화
- 장애 대응
- 확장 전략

다양한 영역들이 있지만 먼저 이번 프로젝트의 인프라 담당자로서 알아야하는 EC2, Nginx, SLL에 대해 정리해보겠다.

## 이 프로젝트에서 내가 할 역할은

팀의 로컬 컴퓨터에서 만든 서버 코드를 인터넷에 공개된 원격 컴퓨터(예: EC2)에 올리고 도메인과 HTTPS로 접속 가능하게 만들어야 한다.

```
사용자 브라우저
   ↓
DNS
   ↓
EC2 서버 (공인 IP)
   ↓
Nginx (443, HTTPS 처리)
   ↓
Spring Boot (8080)
```

그럼 각 단계에 대해 자세히 알아보자.

## 1단계 : EC2 서버 생성

### 1. EC2란 무엇인가

EC2는 AWS가 제공하는 '가상 컴퓨터'이다.
실제 물리 서버가 아니라, 아마존 데이터센터에 존재하는 가상 리눅스 머신이다.

쉽게 말하자면 EC2는 '원격 리눅스 PC 1 대'다.

### 2. EC2 생성 과정에서 중요한 것

EC2를 만들 때 반드시 설정해야 하는 것들이 있다.

1. 운영체제 선택
   - 보통 Ubuntu를 선택한다.
   - 자료가 많고, Nginx 및 Java 설치가 쉽기 떄문이다.
2. 키페어 생성
   - SSH 접속을 위한 개인키 파일이다.
   - 이 파일 없으면 서버에 로그인할 수 없다.
     - 공개키 → EC2 안에 저장됨
     - 개인키(.pem 파일) → 내가 가지고 있음
   - SSH 접속은 다음 원리로 동작한다.
     - 내가 개인키를 제시함
     - 서버가 공개키와 비교함
     - 일치하면 로그인 허용
3. 보안그룹 설정
   - 보안그룹은 '서버의 방화벽'이다.
   - 다음 포트를 반드시 열어야 한다.
     - 22 (SSH 접속용)
     - 80 (HTTP)
     - 443 (HTTPS)
   - 이걸 안 열면 서버는 있어도 접속이 불가능하다.

## 2단계 : EC2에 접속

EC2가 생성되면 공인 IP가 생긴다.

- 공인 IP란 인터넷에서 이 서버를 찾아올 수 있는 실제 주소이다.
- 내부 네트워크에서만 사용되는 것이 아닌 전 세계 인터넷에서 접근 가능한 주소다.
- EC2가 외부와 통신하기 위해서 필요함

SSH 접속은 다음과 같이 한다.

```
ssh -i 키파일.pem ubuntu@공인IP
```

이 순간부터 EC2는 “내가 원격으로 조작하는 리눅스 컴퓨터”가 된다.

## 3단계 : 서버 환경 세팅

이제 이 컴퓨터에 서버 실행 환경을 만들어야 한다.

### 1. Java 설치

우리가 사용하는 Spring Boot는 Java 프로그램이다. 따라서 EC2에 Java가 설치되어야 한다.

```
sudo apt update
sudo apt install openjdk-17-jdk
```

자바 버전 확인 커맨드로 설치되었는지 확인할 수 있다

```
java -version
```

### 2. Spring 프로젝트 업로드

방법은 여러 가지가 있다.

- git clone
- scp로 jar 파일 복사
- CI/CD 사용
  가장 단순한 방법은 jar 파일 복사이다.

```
scp -i 키.pem build/libs/app.jar ubuntu@IP:/home/ubuntu/
```

하지만 이번 프로젝트는 운영 환경이므로 CI/CD 사용을 해보고자 한다.

CI/CD 흐름은 다음과 같다.

1. Git에 push
2. Jenkins가 자동 빌드
3. jar 생성
4. EC2에 자동 배포
5. 서버 재시작

### 3. Spring 실행

EC2 안에서 아래 커맨드를 실행하면 된다.

```
java -jar app.jar
```

기본적으로 8080 포트에서 실행된다.
응답이 오면 서버가 정상 실행 중이라는 뜻이다.
여기까지 왔을 때의 상태는 다음과 같다.

```
EC2
 └─ Spring (8080)
```

하지만 아직 외부에서는 접속 불가능하다.

## 4단계 : Nginx 설치

이제 외부 요청을 받을 준비를 한다.

### 1. Nginx란 무엇인가

Nginx는 웹서버이자 리버스 프록시이다.
역할은 다음과 같다.

- 80/443 포트에서 요청을 받는다.
- Spring(8080)으로 전달한다.
- HTTPS 암호화를 처리한다.

설치 커맨드는 아래와 같다

```
sudo apt install nginx
```

제대로 실행됐는지 확인하려면 아래처럼 status를 확인하면 된다.

```
sudo systemctl status nginx
```

## 5단계 : HTTP 연결 확인

기본적으로 Nginx는 80 포트에서 동작한다.
브라우저에서 `http://공인IP`를 입력하면 Nginx 기본 화면이 나온다.
이 단계가 성공하면 `사용자 → EC2 → Nginx`까지는 연결됐다.

## 6단계 : Nginx를 Spring과 연결

이제 Nginx가 8080으로 요청을 전달하도록 설정한다.
설정 파일 수정해보자.

```
sudo nano /etc/nginx/sites-available/default
```

다음 내용 추가해줘야한다.

```
location / {
    proxy_pass http://localhost:8080;
}
```

문법 검사를하고

```
sudo nginx -t
```

적용해보자

```
sudo systemctl reload nginx
```

여기까지 오면 구조는 다음과 같다.

```
사용자 (80)
   ↓
Nginx
   ↓
Spring (8080)
```

이제 HTTP 접속이 가능해진다.

## 7단계 : 도메인 연결 (DNS)

이제 도메인을 연결한다.
DNS에서 다음 설정을 한다.

```
A 레코드
yourdomain.com → EC2 공인IP
```

그럼 이제 브라우저에서 `http://yourdomain.com`로 접속 가능해진다.

## 8단계 : HTTPS(SSL) 설정

이제 보안 연결을 설정한다.

### 1. SSL 인증서란?

SSL 인증서는 서버의 신뢰를 증명하는 암호화 키이다.
브라우저는 인증서를 통해 다음을 확인한다.

- 이 서버가 진짜 이 도메인의 주인인가
- 암호화 통신을 해도 되는가

### 2. Nginx에 SSL 적용

설정 파일에 아래 내용을 추가해야 한다.

```
server {
    listen 443 ssl;
    server_name yourdomain.com;

    ssl_certificate /경로/fullchain.pem;
    ssl_certificate_key /경로/privkey.pem;

    location / {
        proxy_pass http://localhost:8080;
    }
}
```

그리고 모든 요청을 강제로 보안 연결로 통일하기 위해
HTTP → HTTPS 리다이렉트를 추가해준다.

```
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$host$request_uri;
}
```

적용해보자

```
sudo nginx -t
sudo systemctl reload nginx
```

여기까지 오면 완성 구조는 다음과 같다.

```
사용자 (HTTPS 443)
   ↓
Nginx (SSL 처리)
   ↓
Spring (8080)
```

## 요청흐름

요청 흐름을 이해해야 인프라를 이해하기 용이하다. 꼭 숙지하도록 하자.

0. 사용자가 URL을 입력하면
1. DNS가 IP를 찾는다
2. 브라우저가 443 포트로 접속한다
3. Nginx가 인증서를 보여준다
4. 암호화 세션이 만들어진다
5. 요청이 Spring으로 전달된다
6. 응답이 다시 암호화되어 돌아간다
