-- Migration: Country 데이터 업데이트
-- backup 파일 기준으로 타임스탐프 변환 및 UPSERT
-- Created: 2026-04-03

BEGIN;

INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SX', 534, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '신트마르턴')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CX', 162, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '크리스마스섬')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CK', 184, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '쿡제도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MM', 104, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '미얀마')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BI', 108, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '부룬디')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BY', 112, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '벨라루스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KH', 116, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '캄보디아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CM', 120, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '카메룬')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CA', 124, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '캐나다')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CV', 132, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '카보베르데')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KY', 136, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '케이맨제도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CF', 140, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '중앙아프리카')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LK', 144, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '스리랑카')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TD', 148, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '차드')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CL', 152, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '칠레')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CN', 156, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '중국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TW', 158, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '대만')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CC', 166, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '코코스제도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CO', 170, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '콜롬비아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KM', 174, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '코모로')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('YT', 175, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '마요트')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CG', 178, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '콩고')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CD', 180, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '콩고민주공화국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CR', 188, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '코스타리카')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('HR', 191, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '크로아티아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CU', 192, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '쿠바')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CY', 196, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '사이프러스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CZ', 203, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '체코')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BJ', 204, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '베냉')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('DK', 208, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '덴마크')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('DM', 212, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '도미니카연방')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('DO', 214, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '도미니카공화국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('EC', 218, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '에콰도르')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AU', 36, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '호주')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SB', 90, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '솔로몬제도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('FJ', 242, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '피지')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PF', 258, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '프랑스령 폴리네시아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KI', 296, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '키리바시')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GU', 316, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '괌')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AF', 4, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '아프가니스탄')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AL', 8, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '알바니아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AQ', 10, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남극', '영국령 남극지역')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('DZ', 12, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '알제리')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AD', 20, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '안도라')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AO', 24, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '앙골라')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AG', 28, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '앤티가바부다')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AZ', 31, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '아제르바이잔')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AR', 32, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '아르헨티나')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AT', 40, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '오스트리아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BS', 44, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '바하마')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BH', 48, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '바레인')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BD', 50, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '방글라데시')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AM', 51, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '아르메니아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BB', 52, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '바베이도스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BE', 56, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '벨기에')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BM', 60, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '버뮤다')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BT', 64, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '부탄')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BO', 68, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '볼리비아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BA', 70, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '보스니아헤르체고비나')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BW', 72, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '보츠와나')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BR', 76, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '브라질')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BZ', 84, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '벨리즈')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('IO', 86, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '영국령 인도양 제도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('VG', 92, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '영국령 버진 아일랜드')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BN', 96, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '브루나이')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BG', 100, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '불가리아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SV', 222, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '엘살바도르')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GQ', 226, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '적도기니')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('ET', 231, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '에티오피아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('ER', 232, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '에리트레아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('EE', 233, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '에스토니아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('FO', 234, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '페로제도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('FK', 238, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '포클랜드 제도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('FI', 246, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '핀란드')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('FR', 250, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '프랑스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GF', 254, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '프랑스령 기아나')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('DJ', 262, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '지부티')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GA', 266, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '가봉')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GE', 268, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '조지아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GM', 270, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '감비아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PS', 275, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '팔레스타인')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('DE', 276, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '독일')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GH', 288, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '가나')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GI', 292, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '지브롤터')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GR', 300, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '그리스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GL', 304, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '그린란드')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GD', 308, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '그레나다')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GP', 312, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '과들루프')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GT', 320, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '과테말라')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GN', 324, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '기니')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GY', 328, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '가이아나')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('HT', 332, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '아이티')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('VA', 336, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '교황청')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('HN', 340, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '온두라스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('HK', 344, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '홍콩')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('HU', 348, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '헝가리')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('IS', 352, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '아이슬란드')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('IN', 356, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '인도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('ID', 360, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '인도네시아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('IR', 364, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '이란')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('IQ', 368, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '이라크')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('IE', 372, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '아일랜드')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('IL', 376, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '이스라엘')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('IT', 380, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '이탈리아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('XK', 383, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '코소보')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CI', 384, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '코트디부아르')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('JM', 388, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '자메이카')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('JP', 392, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '일본')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KZ', 398, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '카자흐스탄')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('JO', 400, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '요르단')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KE', 404, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '케냐')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KP', 408, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '조선민주주의인민공화국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KR', 410, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '대한민국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KW', 414, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '쿠웨이트')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KG', 417, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '키르기즈공화국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LA', 418, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '라오스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LB', 422, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '레바논')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LS', 426, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '레소토')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LV', 428, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '라트비아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LR', 430, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '라이베리아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LY', 434, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '리비아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LI', 438, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '리히텐슈타인')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LT', 440, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '리투아니아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LU', 442, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '룩셈부르크')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MO', 446, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '마카오')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MG', 450, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '마다가스카르')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MW', 454, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '말라위')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MY', 458, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '말레이시아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MV', 462, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '몰디브')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('ML', 466, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '말리')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MT', 470, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '몰타')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MQ', 474, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '마르티니크')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MR', 478, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '모리타니아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MU', 480, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '모리셔스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MX', 484, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '멕시코')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MC', 492, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '모나코')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MN', 496, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '몽골')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MD', 498, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '몰도바')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('ME', 499, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '몬테네그로')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MS', 500, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '몬트세랫')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MA', 504, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '모로코')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MZ', 508, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '모잠비크')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('OM', 512, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '오만')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NA', 516, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '나미비아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NP', 524, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '네팔연방')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NL', 528, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '네덜란드')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AN', 530, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '네덜란드령 안틸레스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AW', 533, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '아루바')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BQ', 535, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '보네르섬')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BL', 652, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '생바르텔레미')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SH', 654, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '세인트 헬레나 섬')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('KN', 659, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '세인트키츠네비스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AI', 660, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '앵귈라')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('LC', 662, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '세인트루시아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PM', 666, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '생피에르·미클롱')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('VC', 670, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '세인트빈센트그레나딘')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SM', 674, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '산마리노')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('ST', 678, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '상투메프린시페')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SA', 682, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '사우디아라비아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SN', 686, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '세네갈')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('RS', 688, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '세르비아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SC', 690, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '세이셸')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SL', 694, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '시에라리온')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SG', 702, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '싱가포르')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SK', 703, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '슬로바키아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('VN', 704, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '베트남')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SI', 705, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '슬로베니아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SO', 706, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '소말리아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('ZA', 710, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '남아프리카공화국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('ZW', 716, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '짐바브웨')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('ES', 724, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '스페인')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SS', 728, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '남수단')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('EH', 732, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '사하라 아랍민주공화국(서부사하라)')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SD', 736, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '수단')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SR', 740, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '수리남')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SZ', 748, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '에스와티니')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SE', 752, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '스웨덴')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NR', 520, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '나우루')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NC', 540, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '뉴 칼레도니아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CW', 531, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '퀴라소')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NI', 558, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '니카라과')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NE', 562, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '니제르')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NG', 566, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '나이지리아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NO', 578, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '노르웨이')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PK', 586, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '파키스탄')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PA', 591, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '파나마')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PY', 600, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '파라과이')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PE', 604, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '페루')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PH', 608, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '필리핀')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PL', 616, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '폴란드')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PT', 620, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '포르투갈')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GW', 624, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '기니비사우')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TL', 626, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '동티모르')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PR', 630, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '푸에르토리코')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('QA', 634, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '카타르')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('RE', 638, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '레위니옹')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('RO', 642, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '루마니아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('VU', 548, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '바누아투')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NZ', 554, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '뉴질랜드')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NU', 570, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '니우에')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('NF', 574, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '노퍽섬')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MP', 580, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '북마리아나 군도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('FM', 583, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '마이크로네시아연방')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MH', 584, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '마셜제도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PW', 585, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '팔라우')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PG', 598, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '파푸아뉴기니')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('PN', 612, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '핏케언 섬')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('UM', 581, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '미국령 군소 제도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('RU', 643, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '러시아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('RW', 646, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '르완다')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TO', 776, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '통가')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TV', 798, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '투발루')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('WF', 876, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '왈리스·퓌튀나')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('WS', 882, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '오세아니아', '사모아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('VI', 850, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '미국령 버진아일랜드')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('CH', 756, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '스위스')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('SY', 760, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '시리아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TJ', 762, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '타지키스탄')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TH', 764, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '태국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TG', 768, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '토고')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TT', 780, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '트리니다드토바고')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('AE', 784, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '아랍에미리트')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TN', 788, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '튀니지')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TR', 792, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '튀르키예공화국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TM', 795, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '투르크메니스탄')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TC', 796, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '터크스·케이커스 제도')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('UG', 800, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '우간다')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('UA', 804, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '우크라이나')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('MK', 807, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '북마케도니아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('EG', 818, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '이집트')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GB', 826, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '영국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('GG', 831, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '건지')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('JE', 832, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '저지')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('IM', 833, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '유럽', '맨 섬')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('TZ', 834, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '탄자니아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('US', 840, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '북아메리카', '미합중국')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('BF', 854, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '부르키나파소')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('UY', 858, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '우루과이')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('UZ', 860, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '우즈베키스탄')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('VE', 862, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '남아메리카', '베네수엘라볼리바르')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('YE', 887, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아시아', '예멘')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;
INSERT INTO public.country (country_code, country_id, created_at, updated_at, continent, country_name) VALUES ('ZM', 894, '2026-03-28 08:55:25.262329 +09:00', '2026-03-28 08:55:25.262329 +09:00', '아프리카', '잠비아')
ON CONFLICT (country_code) DO UPDATE SET country_id = EXCLUDED.country_id, updated_at = EXCLUDED.updated_at, continent = EXCLUDED.continent, country_name = EXCLUDED.country_name;

COMMIT;
