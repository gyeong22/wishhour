# Postgres Initdb Team Guide

## 목적

팀원이 Postgres 초기화와 country seed 적용을 상황별로 헷갈리지 않게 실행하는 가이드다.

## 먼저 구분할 것

### 새 DB를 처음 올리는 경우
- `initdb/` 자동 실행 경로를 사용한다.

### 이미 DB가 있는 상태에서 country seed만 다시 넣는 경우
- `manual/` 경로를 사용한다.

### 기존 DB schema 자체를 바꾸는 경우
- `migration/` 경로를 사용한다.

## 파일 역할

```text
docker/postgres/
  initdb/
    01_schema.sql
    02_country_seed.sql
  manual/
    country_seed.sql
  migration/
    README.md

scripts/
  generate_country_init_sql.ps1
  apply-country-seed.ps1
```

## 가이드 1. 새 DB를 처음 올릴 때

### 언제 쓰나
- 새 팀원이 처음 환경을 올릴 때
- `postgres_data` 볼륨을 지운 뒤 다시 시작할 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
docker compose -f docker-compose.yml -f docker-compose-dev.yml up -d postgres
```

### 기대 결과
- `docker/postgres/initdb/01_schema.sql` 실행
- `docker/postgres/initdb/02_country_seed.sql` 실행
- `country` 테이블 생성
- country seed 자동 입력

### 확인 명령
```powershell
docker exec star-postgres-dev psql -U app -d app -c "SELECT COUNT(*) AS country_count FROM country;"
docker exec star-postgres-dev psql -U app -d app -c "SELECT country_id, country_code FROM country WHERE country_code IN ('KR','US','JP') ORDER BY country_code;"
```

## 가이드 2. 기존 DB에 country seed만 다시 넣을 때

### 언제 쓰나
- 볼륨은 유지하고 있고
- `country` seed만 다시 반영하고 싶을 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
powershell -ExecutionPolicy Bypass -File .\scripts\apply-country-seed.ps1
```

### 특정 DB에 넣고 싶을 때
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\apply-country-seed.ps1 -DbName app
```

### 기대 결과
- 기존 DB 구조는 유지
- `docker/postgres/manual/country_seed.sql`만 재적용
- `country` 데이터 upsert 반영

### 확인 명령
```powershell
docker exec star-postgres-dev psql -U app -d app -c "SELECT COUNT(*) AS country_count FROM country;"
```

## 가이드 3. Postgres 최초 초기화를 다시 재현하고 싶을 때

### 언제 쓰나
- `initdb` 자동 실행이 실제로 되는지 다시 확인하고 싶을 때
- 새 팀원 환경과 같은 상태를 재현하고 싶을 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
docker compose -f docker-compose.yml -f docker-compose-dev.yml stop postgres
docker compose -f docker-compose.yml -f docker-compose-dev.yml rm -f postgres
docker volume rm wishhourbe_postgres_data
docker compose -f docker-compose.yml -f docker-compose-dev.yml up -d postgres
```

### 확인 명령
```powershell
docker logs star-postgres-dev --tail 200
docker exec star-postgres-dev psql -U app -d app -c "SELECT COUNT(*) AS country_count FROM country;"
```

## 가이드 4. CSV 기준 SQL을 다시 생성할 때

### 언제 쓰나
- country seed CSV가 바뀌었을 때
- `initdb/manual/init.sql` 파일들을 다시 생성해야 할 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
powershell -ExecutionPolicy Bypass -File .\scripts\generate_country_init_sql.ps1
```

### 갱신되는 파일
- `docker/postgres/initdb/01_schema.sql`
- `docker/postgres/initdb/02_country_seed.sql`
- `docker/postgres/manual/country_seed.sql`
- `docker/postgres/init.sql`

## 가이드 5. schema 변경이 필요할 때

### 규칙
- `initdb/`에 넣지 않는다
- `manual/`에 넣지 않는다
- `migration/`으로 분리한다

### 이유
- `initdb`는 새 DB 최초 bootstrap 용도
- `manual`은 반복 가능한 seed 용도
- schema 변경은 기존 DB에도 반영돼야 하므로 별도 migration으로 관리해야 한다

## 주의사항

### 1) `initdb/`는 매번 자동 재실행되지 않는다
- 빈 DB 최초 초기화 때만 자동 실행된다

### 2) 기존 DB 반영은 `manual` 또는 `migration`이다
- seed만 다시 넣을 때: `manual`
- 구조를 바꿀 때: `migration`

### 3) `init.sql`은 legacy 호환용이다
- 운영 기준은 `initdb/`와 `manual/`이다
