ROLLBACK ;

BEGIN;

-- target + target_alias dummy seed
-- If a previous run failed in the same SQL session, run ROLLBACK first.
--
-- This script seeds:
-- - target: 5000 rows
-- - target_alias: companion aliases for seeded targets
--
-- Required parent data:
-- - category ids 1..10 must exist
-- - basic_id_sequence must exist
--
-- Bootstrap:
-- - target / target_alias tables are created if missing
--
-- Notes:
-- - target unique key is (category_id, name)
-- - target_alias references target via recipient_target_id
-- - rerunnable: existing names / aliases are skipped
-- - top names are short Korean names such as 지구, 바나나, 방탄소년단, 임영웅

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = current_schema()
          AND table_name = 'target'
    ) THEN
        CREATE TABLE target (
            category_id BIGINT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL,
            target_id BIGINT NOT NULL,
            updated_at TIMESTAMPTZ NULL,
            name VARCHAR(255) NULL
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = current_schema()
          AND table_name = 'target_alias'
    ) THEN
        CREATE TABLE target_alias (
            created_at TIMESTAMPTZ NOT NULL,
            id BIGINT NOT NULL,
            recipient_target_id BIGINT NOT NULL,
            updated_at TIMESTAMPTZ NULL,
            alias_name VARCHAR(255) NULL,
            normalized_alias VARCHAR(255) NOT NULL
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = current_schema()
          AND table_name = 'category'
    ) THEN
        RAISE EXCEPTION 'category table not found. Apply category seed first.';
    END IF;

    IF (
        SELECT COUNT(*)
        FROM category
        WHERE category_id BETWEEN 1 AND 10
    ) < 10 THEN
        RAISE EXCEPTION 'category ids 1..10 must exist before running target seed.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.sequences
        WHERE sequence_schema = current_schema()
          AND sequence_name = 'basic_id_sequence'
    ) THEN
        RAISE EXCEPTION 'basic_id_sequence not found. Verify Hibernate sequence creation first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'target'::regclass
          AND conname = 'target_pkey'
    ) THEN
        ALTER TABLE target
            ADD CONSTRAINT target_pkey PRIMARY KEY (target_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'target'::regclass
          AND conname = 'uk_target_category_name'
    ) THEN
        ALTER TABLE target
            ADD CONSTRAINT uk_target_category_name UNIQUE (category_id, name);
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'target_alias'::regclass
          AND conname = 'target_alias_pkey'
    ) THEN
        ALTER TABLE target_alias
            ADD CONSTRAINT target_alias_pkey PRIMARY KEY (id);
    END IF;
END $$;

WITH category_plan AS (
    SELECT *
    FROM (
        VALUES
            (1, 1200),
            (2,  700),
            (3,  600),
            (4,  450),
            (5,  400),
            (6,  400),
            (7,  350),
            (8,  300),
            (9,  400),
            (10, 200)
    ) AS v(category_id, total_count)
),
special_targets AS (
    SELECT *
    FROM (
        VALUES
            (1,  1, '임영웅'),
            (1,  2, '아이유'),
            (1,  3, '손흥민'),
            (1,  4, '유재석'),
            (1,  5, '김연아'),
            (1,  6, '봉준호'),
            (1,  7, '이정재'),
            (1,  8, '박보검'),

            (2,  1, '고양이'),
            (2,  2, '강아지'),
            (2,  3, '판다'),
            (2,  4, '호랑이'),
            (2,  5, '돌고래'),
            (2,  6, '펭귄'),
            (2,  7, '토끼'),
            (2,  8, '여우'),

            (3,  1, '나무'),
            (3,  2, '바다'),
            (3,  3, '꽃'),
            (3,  4, '장미'),
            (3,  5, '튤립'),
            (3,  6, '바나나'),
            (3,  7, '무지개'),
            (3,  8, '폭포'),

            (4,  1, '서울'),
            (4,  2, '부산'),
            (4,  3, '제주도'),
            (4,  4, '대한민국'),
            (4,  5, '파리'),
            (4,  6, '뉴욕'),
            (4,  7, '도쿄'),
            (4,  8, '런던'),

            (5,  1, '방탄소년단'),
            (5,  2, '삼성전자'),
            (5,  3, '오픈에이아이'),
            (5,  4, '유엔'),
            (5,  5, '하이브'),
            (5,  6, '적십자'),
            (5,  7, '디즈니'),
            (5,  8, '넷플릭스'),

            (6,  1, '서울이글스'),
            (6,  2, '토트넘'),
            (6,  3, '레이커스'),
            (6,  4, '두산베어스'),
            (6,  5, '엘지트윈스'),
            (6,  6, '맨체스터유나이티드'),
            (6,  7, '한화이글스'),
            (6,  8, '기아타이거즈'),

            (7,  1, '지구'),
            (7,  2, '태양'),
            (7,  3, '달'),
            (7,  4, '북극'),
            (7,  5, '남극'),
            (7,  6, '하늘'),
            (7,  7, '빙하'),
            (7,  8, '산호'),

            (8,  1, '피카츄'),
            (8,  2, '짱구'),
            (8,  3, '도라에몽'),
            (8,  4, '루피'),
            (8,  5, '엘사'),
            (8,  6, '슈퍼맨'),
            (8,  7, '스파이더맨'),
            (8,  8, '미키마우스'),

            (9,  1, '우산'),
            (9,  2, '시계'),
            (9,  3, '연필'),
            (9,  4, '노트북'),
            (9,  5, '종이비행기'),
            (9,  6, '카메라'),
            (9,  7, '기타'),
            (9,  8, '나침반'),

            (10, 1, '사랑'),
            (10, 2, '행복'),
            (10, 3, '소원'),
            (10, 4, '기적'),
            (10, 5, '평화'),
            (10, 6, '미래'),
            (10, 7, '추억'),
            (10, 8, '약속')
    ) AS v(category_id, priority, name)
),
special_ranked AS (
    SELECT
        st.category_id,
        st.priority,
        st.name,
        ROW_NUMBER() OVER (PARTITION BY st.category_id ORDER BY st.priority, st.name) AS seq
    FROM special_targets st
),
special_counts AS (
    SELECT
        sr.category_id,
        COUNT(*) AS special_count
    FROM special_ranked sr
    GROUP BY sr.category_id
),
name_parts AS (
    SELECT *
    FROM (
        VALUES
            (
                1,
                ARRAY['김','이','박','최','정','강','조','윤','장','임','한','오','서','신','권','황','안','송','전','홍']::TEXT[],
                ARRAY[
                    '민준','서준','도윤','예준','시우','하준','주원','지후','지호','준우',
                    '현우','우진','서진','민재','유준','예성','태윤','태민','규민','승현',
                    '정우','연우','시현','선우','건우','윤호','진우','성준','하람','지온',
                    '서윤','지안','하린','서아','수아','예린','다은','채원','채윤','나연',
                    '다연','예은','지민','수빈','혜원','하은','도아','주아','유나','민지',
                    '서연','지우','하영','수현','아린','가은','은서','예나','세아','윤서',
                    '소민','연서','유리','나린','소율','하율','채아','예림','다혜','재희',
                    '현서','다온','하랑','유정','예담','서희','지율','다솜','하나','예주'
                ]::TEXT[],
                ''::TEXT
            ),
            (
                2,
                ARRAY['산','들','바다','하늘','달','별','숲','강','눈','불','바람','새벽','노을','구름','해','돌','꽃','은빛','초록','푸른']::TEXT[],
                ARRAY['고양이','강아지','판다','호랑이','돌고래','펭귄','토끼','여우','고래','참새','독수리','부엉이','수달','치타','코끼리','기린','얼룩말','다람쥐','하마','곰','표범','매','두루미','사슴','알파카','앵무새','물개','바다거북','북극곰','너구리','고슴도치','타조','코알라','하이에나','캥거루','치와와','진돗개','까마귀','라쿤','해달']::TEXT[],
                ' '::TEXT
            ),
            (
                3,
                ARRAY['푸른','초록','은빛','달빛','새벽','노을','고요한','반짝이는','맑은','깊은','바람','하늘','꽃','이슬','구름','바다','별빛','햇살','물결','숲속']::TEXT[],
                ARRAY['나무','숲','바다','강','호수','산','꽃','장미','벚꽃','민들레','선인장','대나무','단풍','소나무','해바라기','구름','비','바람','파도','무지개','바나나','사과','포도','딸기','복숭아','귤','레몬','수박','멜론','밤하늘','들판','계곡','빙하','별빛','자작나무','튤립','라일락','억새','폭포','새싹']::TEXT[],
                ' '::TEXT
            ),
            (
                4,
                ARRAY['서울','부산','제주','강릉','여수','전주','경주','춘천','속초','울산','한강','남해','동해','서해','금강','낙동','설악','한라','백두','강원']::TEXT[],
                ARRAY['도시','항구','섬','마을','해변','계곡','언덕','광장','거리','공원','호수','들판','정원','고원','관문','만','산맥','강변','숲길','남문','북문','중심지','시장','역','하늘길']::TEXT[],
                ' '::TEXT
            ),
            (
                5,
                ARRAY['한빛','미래','새벽','푸른','열린','다온','늘봄','온누리','해솔','별빛','청명','한결','라온','가치','하나','우리','시선','지음','이음','드림']::TEXT[],
                ARRAY['재단','연구소','협회','연합','센터','그룹','네트워크','위원회','프로젝트','스튜디오','랩','모임','캠프','본부','공동체','팀','연대','포럼','연구회','지원단','기획단','연수원','연맹','파트너스','클럽']::TEXT[],
                ' '::TEXT
            ),
            (
                6,
                ARRAY['서울','부산','대구','인천','광주','대전','울산','수원','전주','창원','제주','한강','백두','한라','강원','경기','충청','전북','전남','경북']::TEXT[],
                ARRAY['타이거즈','이글스','라이온즈','베어스','위너스','스타즈','드래곤즈','유나이티드','레이서즈','워리어즈','썬더스','스파크','블레이즈','피닉스','나이츠','아처스','플라이어스','마스터즈','가디언즈','브레이브스','샤크스','루키즈','스톰','볼츠','체이서즈']::TEXT[],
                ' '::TEXT
            ),
            (
                7,
                ARRAY['푸른','은빛','새벽','맑은','깊은','고요한','반짝이는','초록','빛나는','한낮','저녁','북극','남극','바다','숲','하늘','태양','달','별','바람']::TEXT[],
                ARRAY['지구','대기','바다','숲','미래','기후','행성','파도','정원','지도','항로','관측소','연구단','보전단','수호대','네트워크','기금','시간','물결','빙하']::TEXT[],
                ' '::TEXT
            ),
            (
                8,
                ARRAY['달빛','은하','불꽃','바람','그림자','전설','새벽','수호','번개','별빛','얼음','바다','숲','검은','하얀','붉은','푸른','금빛','은빛','마법']::TEXT[],
                ARRAY['전사','마법사','기사','요정','로봇','탐험가','해적','공주','왕자','괴도','영웅','수호자','닌자','드래곤','천사','악동','거인','마왕','괴물','탐정']::TEXT[],
                ' '::TEXT
            ),
            (
                9,
                ARRAY['종이','유리','별','달','바람','꿈','빛','소원','시간','마음','기억','그림자','노래','향기','구름','파도','책','연필','우산','바나나']::TEXT[],
                ARRAY['비행기','병','조각','우산','시계','나침반','편지','노트','조명','상자','열쇠','다리','캔버스','문','창','물결','멜로디','지도','카드','조약돌','구슬','연','장치','손전등','램프']::TEXT[],
                ' '::TEXT
            ),
            (
                10,
                ARRAY['작은','큰','느린','빠른','고요한','반짝이는','따뜻한','선명한','조용한','자유로운','깊은','새로운','오래된','찬란한','희미한']::TEXT[],
                ARRAY['사랑','행복','소원','기적','평화','미래','약속','여행','계절','추억','오늘','내일','순간','기억','편지','파도','온기','용기','리듬','상상']::TEXT[],
                ' '::TEXT
            )
    ) AS v(category_id, left_parts, right_parts, separator)
),
numbered_targets AS (
    SELECT
        cp.category_id,
        gs AS seq
    FROM category_plan cp
    CROSS JOIN LATERAL generate_series(1, cp.total_count) AS gs
),
prepared_targets AS (
    SELECT
        nt.category_id,
        nt.seq,
        CASE
            WHEN sr.name IS NOT NULL THEN sr.name
            ELSE
                np.left_parts[
                    1 + (
                        ((nt.seq - COALESCE(sc.special_count, 0) - 1) / array_length(np.right_parts, 1))
                        % array_length(np.left_parts, 1)
                    )
                ]
                || np.separator ||
                np.right_parts[
                    1 + (
                        (nt.seq - COALESCE(sc.special_count, 0) - 1)
                        % array_length(np.right_parts, 1)
                    )
                ]
        END AS name,
        TIMESTAMPTZ '2024-01-01 09:00:00+09'
            + (((nt.category_id * 17 + nt.seq * 3) % 720) * interval '1 day')
            + (((nt.seq * 113 + nt.category_id * 29) % 86400) * interval '1 second') AS created_at,
        TIMESTAMPTZ '2024-01-01 09:00:00+09'
            + (((nt.category_id * 17 + nt.seq * 3) % 720) * interval '1 day')
            + (((nt.seq * 113 + nt.category_id * 29) % 86400) * interval '1 second')
            + (((nt.seq * 5) % 48) * interval '1 hour') AS updated_at
    FROM numbered_targets nt
    JOIN name_parts np
      ON np.category_id = nt.category_id
    LEFT JOIN special_counts sc
      ON sc.category_id = nt.category_id
    LEFT JOIN special_ranked sr
      ON sr.category_id = nt.category_id
     AND sr.seq = nt.seq
),
missing_targets AS (
    SELECT
        pt.category_id,
        pt.seq,
        pt.name,
        pt.created_at,
        pt.updated_at
    FROM prepared_targets pt
    WHERE NOT EXISTS (
        SELECT 1
        FROM target t
        WHERE t.category_id = pt.category_id
          AND t.name = pt.name
    )
),
inserted_targets AS (
    INSERT INTO target (
        target_id,
        name,
        category_id,
        created_at,
        updated_at
    )
    SELECT
        nextval('basic_id_sequence'),
        mt.name,
        mt.category_id,
        mt.created_at,
        mt.updated_at
    FROM missing_targets mt
    ORDER BY mt.category_id, mt.seq
    RETURNING target_id, category_id, name
),
existing_seeded_targets AS (
    SELECT
        t.target_id,
        pt.category_id,
        pt.seq,
        pt.name,
        pt.created_at,
        pt.updated_at
    FROM prepared_targets pt
    JOIN target t
      ON t.category_id = pt.category_id
     AND t.name = pt.name
),
newly_seeded_targets AS (
    SELECT
        it.target_id,
        pt.category_id,
        pt.seq,
        pt.name,
        pt.created_at,
        pt.updated_at
    FROM prepared_targets pt
    JOIN inserted_targets it
      ON it.category_id = pt.category_id
     AND it.name = pt.name
),
seeded_targets AS (
    SELECT
        est.target_id,
        est.category_id,
        est.seq,
        est.name,
        est.created_at,
        est.updated_at
    FROM existing_seeded_targets est

    UNION ALL

    SELECT
        nst.target_id,
        nst.category_id,
        nst.seq,
        nst.name,
        nst.created_at,
        nst.updated_at
    FROM newly_seeded_targets nst
),
alias_candidates AS (
    SELECT
        st.target_id AS recipient_target_id,
        st.name AS alias_name,
        LOWER(st.name) AS normalized_alias,
        st.created_at,
        st.updated_at,
        1 AS alias_order
    FROM seeded_targets st

    UNION ALL

    SELECT
        st.target_id AS recipient_target_id,
        REPLACE(st.name, ' ', '') AS alias_name,
        LOWER(REPLACE(st.name, ' ', '')) AS normalized_alias,
        st.created_at,
        st.updated_at,
        2 AS alias_order
    FROM seeded_targets st

    UNION ALL

    SELECT
        st.target_id AS recipient_target_id,
        CASE
            WHEN st.category_id = 1 AND CHAR_LENGTH(st.name) >= 3
                THEN SUBSTRING(st.name FROM 1 FOR 1) || ' ' || SUBSTRING(st.name FROM 2)
            ELSE REPLACE(st.name, ' ', '-')
        END AS alias_name,
        LOWER(
            CASE
                WHEN st.category_id = 1 AND CHAR_LENGTH(st.name) >= 3
                    THEN SUBSTRING(st.name FROM 1 FOR 1) || ' ' || SUBSTRING(st.name FROM 2)
                ELSE REPLACE(st.name, ' ', '-')
            END
        ) AS normalized_alias,
        st.created_at,
        st.updated_at,
        3 AS alias_order
    FROM seeded_targets st
),
distinct_aliases AS (
    SELECT DISTINCT
        ac.recipient_target_id,
        ac.alias_name,
        ac.normalized_alias,
        ac.created_at,
        ac.updated_at,
        ac.alias_order
    FROM alias_candidates ac
    WHERE ac.alias_name IS NOT NULL
      AND ac.alias_name <> ''
),
missing_aliases AS (
    SELECT
        da.recipient_target_id,
        da.alias_name,
        da.normalized_alias,
        da.created_at,
        da.updated_at,
        da.alias_order
    FROM distinct_aliases da
    WHERE NOT EXISTS (
        SELECT 1
        FROM target_alias ta
        WHERE ta.recipient_target_id = da.recipient_target_id
          AND ta.alias_name = da.alias_name
    )
)
INSERT INTO target_alias (
    id,
    recipient_target_id,
    alias_name,
    normalized_alias,
    created_at,
    updated_at
)
SELECT
    nextval('basic_id_sequence'),
    ma.recipient_target_id,
    ma.alias_name,
    ma.normalized_alias,
    ma.created_at,
    ma.updated_at
FROM missing_aliases ma
ORDER BY ma.recipient_target_id, ma.alias_order, ma.alias_name;

COMMIT;
