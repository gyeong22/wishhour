-- =============================================================
-- 통합 테스트용 테이블 DDL
--
-- wish 테이블은 Wish JPA 엔티티로 Hibernate가 자동 생성하므로 제외.
-- 아래는 Batch 서버가 JDBC로만 접근하는 테이블들 (JPA 엔티티 없음).
-- IF NOT EXISTS: 두 번째 테스트 클래스 실행 시 컨테이너가 공유되어도 안전.
--
-- NOTE: PK는 프로덕션과 동일하게 basic_id_sequence 공유 시퀀스 사용.
--       UPSERT SQL이 nextval('basic_id_sequence')를 직접 호출하므로
--       각 테이블의 SERIAL이 아닌 공유 시퀀스가 반드시 있어야 함.
-- =============================================================

-- 프로덕션(BE JPA)과 동일한 공유 시퀀스
CREATE SEQUENCE IF NOT EXISTS basic_id_sequence START 1 INCREMENT 50;

-- wish_keyword: 소원-키워드 M:N 연결
CREATE TABLE IF NOT EXISTS wish_keyword (
    wish_keyword_id BIGSERIAL PRIMARY KEY,
    wish_id         BIGINT NOT NULL,
    keyword_id      BIGINT NOT NULL
);

-- keyword: 키워드 목록 (group_id=NULL 이면 클러스터링 미완료)
CREATE TABLE IF NOT EXISTS keyword (
    keyword_id BIGSERIAL PRIMARY KEY,
    group_id   BIGINT
);

-- user_keyword_total: 유저별·이벤트별 키워드 누적 카운트 (keywordCountingJob 작성)
CREATE TABLE IF NOT EXISTS user_keyword_total (
    user_keyword_total_id BIGINT NOT NULL DEFAULT nextval('basic_id_sequence') PRIMARY KEY,
    user_id               BIGINT NOT NULL,
    keyword_id            BIGINT NOT NULL,
    event_id              BIGINT NOT NULL,
    total_count           BIGINT NOT NULL DEFAULT 0,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ DEFAULT now(),
    CONSTRAINT uk_user_keyword_total_user_keyword_event
        UNIQUE (user_id, keyword_id, event_id)
);

-- target_keyword_total: 타겟별·이벤트별 키워드 누적 카운트 (keywordCountingJob 작성)
CREATE TABLE IF NOT EXISTS target_keyword_total (
    target_keyword_total_id BIGINT NOT NULL DEFAULT nextval('basic_id_sequence') PRIMARY KEY,
    target_id               BIGINT NOT NULL,
    keyword_id              BIGINT NOT NULL,
    event_id                BIGINT NOT NULL,
    total_count             BIGINT NOT NULL DEFAULT 0,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ DEFAULT now(),
    CONSTRAINT uk_target_keyword_total_target_keyword_event
        UNIQUE (target_id, keyword_id, event_id)
);

-- user_stats: 유저별 키워드 그룹 통계 + 랭킹 (statsMaterializationJob 작성)
CREATE TABLE IF NOT EXISTS user_stats (
    user_stats_id BIGINT NOT NULL DEFAULT nextval('basic_id_sequence') PRIMARY KEY,
    user_id       BIGINT NOT NULL,
    group_id      BIGINT NOT NULL,
    count         BIGINT NOT NULL,
    rank          BIGINT NOT NULL,
    event_id      BIGINT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ DEFAULT now()
);

-- target_stats: 이벤트 전체 키워드 그룹 트렌드 랭킹 (statsMaterializationJob 작성)
CREATE TABLE IF NOT EXISTS target_stats (
    target_stats_id BIGINT NOT NULL DEFAULT nextval('basic_id_sequence') PRIMARY KEY,
    stats_type      VARCHAR(50) NOT NULL,
    entity_value    TEXT        NOT NULL,
    count           BIGINT      NOT NULL,
    rank            BIGINT      NOT NULL,
    event_id        BIGINT      NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);
