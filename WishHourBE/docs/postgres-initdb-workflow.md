# Postgres Init/Seed Workflow

## 목적

Postgres 초기화와 country seed 적용 경로를 역할별로 분리한다.

- `initdb/`: 새 DB 최초 초기화용
- `manual/`: 기존 DB seed 재적용용
- `migration/`: 기존 DB schema 변경용

## 파일 구조

```text
docker/postgres/
  init.sql                         # legacy consolidated compatibility file
  initdb/
    01_schema.sql                  # first-time schema bootstrap
    02_country_seed.sql            # first-time country seed
  manual/
    country_seed.sql               # repeatable seed re-apply
  migration/
    README.md

scripts/
  generate_country_init_sql.ps1
  apply-country-seed.ps1
```

## 1) 새 DB 최초 초기화

`docker-compose-dev.yml`는 아래 경로를 Postgres init directory로 마운트한다.

```yaml
volumes:
  - postgres_data:/var/lib/postgresql/data
  - ./docker/postgres/initdb:/docker-entrypoint-initdb.d
```

새 볼륨으로 Postgres를 올리면 아래 순서로 자동 실행된다.

1. `01_schema.sql`
2. `02_country_seed.sql`

실행 예시:

```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
docker compose -f docker-compose.yml -f docker-compose-dev.yml up -d postgres
```

## 2) 기존 DB에 country seed 다시 넣기

기존 볼륨이 살아 있는 상태에서는 `/docker-entrypoint-initdb.d` 자동 실행을 기대하지 않는다.

대신 아래 스크립트를 사용한다.

```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
powershell -ExecutionPolicy Bypass -File .\scripts\apply-country-seed.ps1
```

특정 DB에 넣고 싶으면:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\apply-country-seed.ps1 -DbName app
```

## 3) schema 변경

컬럼/제약/인덱스가 바뀌는 경우는 `initdb/`나 `manual/`에 넣지 않는다.

- 새 DB 최초 초기화만 필요하면 `initdb/`
- 기존 DB에도 반영돼야 하면 `migration/`

즉:

- `initdb` = bootstrap
- `manual` = repeatable seed
- `migration` = schema evolution

## 4) seed 생성 갱신

CSV 원본에서 SQL 파일들을 다시 만들려면:

```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
powershell -ExecutionPolicy Bypass -File .\scripts\generate_country_init_sql.ps1
```

이 스크립트는 아래 파일들을 동시에 갱신한다.

- `docker/postgres/initdb/01_schema.sql`
- `docker/postgres/initdb/02_country_seed.sql`
- `docker/postgres/manual/country_seed.sql`
- `docker/postgres/init.sql`

## 5) 주의사항

- `initdb/`는 매 컨테이너 시작마다 재실행되지 않는다.
- 기존 DB에 반영이 필요하면 `manual` 또는 `migration` 경로를 사용한다.
- `init.sql`은 legacy 호환용으로 유지하지만, 운영 기준 source-of-truth는 `initdb/`와 `manual/`이다.
