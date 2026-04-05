BEGIN;

-- category bootstrap seed
--
-- This script only creates and seeds the category table.
-- It does NOT create or seed target / target_alias rows.
--
-- Recommended order:
-- 1. 001_category_seed.sql
-- 2. 003_target_and_target_alias_seed.sql
--
-- 003_target_and_target_alias_seed.sql is responsible for bootstrapping target / target_alias
-- tables when they do not exist.
--
-- 1) 테이블 생성 (없으면)
CREATE TABLE IF NOT EXISTS category (
                                        category_id   BIGINT PRIMARY KEY,
                                        created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                                        updated_at    TIMESTAMPTZ DEFAULT NOW(),
                                        category_name VARCHAR(255) NOT NULL
);

-- 2) 컬럼 보강 (기존 테이블 대응)
ALTER TABLE category ADD COLUMN IF NOT EXISTS category_id BIGINT;
ALTER TABLE category ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ;
ALTER TABLE category ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;
ALTER TABLE category ADD COLUMN IF NOT EXISTS category_name VARCHAR(255);

-- 3) 기본값 및 NOT NULL 정리
ALTER TABLE category ALTER COLUMN created_at SET DEFAULT NOW();
ALTER TABLE category ALTER COLUMN updated_at SET DEFAULT NOW();
ALTER TABLE category ALTER COLUMN category_name SET NOT NULL;

-- 4) PK 보장 (없을 경우만 추가)
DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint
            WHERE conname = 'category_pkey'
        ) THEN
            ALTER TABLE category ADD PRIMARY KEY (category_id);
        END IF;
    END $$;

-- 5) 데이터 (UPSERT)
INSERT INTO category (category_id, created_at, updated_at, category_name)
VALUES
    (1, NOW(), NOW(), '사람'),
    (2, NOW(), NOW(), '동물'),
    (3, NOW(), NOW(), '식물/자연'),
    (4, NOW(), NOW(), '국가/지역'),
    (5, NOW(), NOW(), '조직/집단'),
    (6, NOW(), NOW(), '팀/스포츠'),
    (7, NOW(), NOW(), '지구/환경'),
    (8, NOW(), NOW(), '가상 인물/캐릭터'),
    (9, NOW(), NOW(), '사물/개념'),
    (10, NOW(), NOW(), '기타')
ON CONFLICT (category_id) DO UPDATE
    SET category_name = EXCLUDED.category_name,
        updated_at = NOW();

COMMIT;
