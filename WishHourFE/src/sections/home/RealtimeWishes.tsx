import { useEffect, useState } from 'react';

// ============================================
// Mock 데이터
// ============================================
const MOCK_WISHES = [
  { user: '차만아기코알이', text: '모두가 블로그를 쓰게 해주세요' },
  { user: '춤추는황금복음밥', text: '전 세계 토끼가 행복하게 풀 먹어. 그리고 한국에도 토끼가 들어왔으면 좋겠음. 진짜 제발 작하게 살게요.' },
  { user: '노루궁댕이는몰랐다', text: '친구가 스페인에 갔으면 좋겠어요. 근데 나도 대려가는 거임. 그럼 친구도 좋고 나도 즐거잖아.' },
  { user: '아프지마사랑둥아', text: '모두가 아프지 않았으면 좋겠어요. 그러면 병원에 아무도 오지 않겠지? 그럼 알도 없겠지? 개꿀' },
  { user: '가끔나르는늘을흘린다', text: '우리 양강이가 취직했으면 좋겠이' },
  { user: '수많은경우의수를돌고돌아론드에진출한대한민국', text: '야구시즌이 1년 내내 끝나지 않았으면 조켓내' },
  { user: '별을좋아하는사람', text: '올해는 꼭 여행 가고 싶어요. 제주도라도 좋으니까!' },
  { user: '고양이집사123', text: '우리 고양이가 건강하게 오래오래 살았으면 좋겠어요' },
  { user: '새벽세시독서클럽', text: '이번 달 안에 책 한 권 다 읽기... 할 수 있겠지?' },
  { user: '졸업하고싶다제발', text: '논문 통과되게 해주세요 교수님이 착해지게 해주세요' },
];

// ============================================
// 타입 정의
// ============================================
type Wish = {
  id: number;
  user: string;
  text: string;
};

/** 새 소원이 추가될 때마다 고유 ID 생성용 카운터 */
let nextId = 1;

/** 소원이 추가되는 간격 (ms) */
const WISH_INTERVAL_MS = 2500;

/** 화면에 표시할 최대 소원 개수 */
const MAX_VISIBLE = 10;

/** 상단 페이드 끝 위치 — 이 지점까지 투명 → 불투명으로 전환 */
const MASK_FADE_TOP_END = '30%';
/** 하단 페이드 시작 위치 — 이 지점부터 불투명 → 투명으로 전환 */
const MASK_FADE_BOTTOM_START = '40%';
/** 상하 페이드 마스크 그라데이션 */
const MASK_GRADIENT = `linear-gradient(to bottom, transparent 0%, black ${MASK_FADE_TOP_END}, black ${MASK_FADE_BOTTOM_START}, transparent 100%)`;

// ============================================
// RealtimeWishes 컴포넌트
// ============================================
/**
 * 실시간 소원 피드 컴포넌트
 *
 * 구성:
 * 1. 고정 컨테이너 — 화면 왼쪽, 헤더 아래
 * 2. mask-image — 상단으로 갈수록 점점 투명하게 페이드
 * 3. 소원 목록 — 새 소원이 아래에 추가되면 기존 소원이 위로 밀림
 * 4. 진입 애니메이션 — 새 소원이 아래에서 위로 슬라이드
 */
export default function RealtimeWishes() {
  const [wishes, setWishes] = useState<Wish[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const random = MOCK_WISHES[Math.floor(Math.random() * MOCK_WISHES.length)];
      setWishes((prev) => {
        const newWish: Wish = { ...random, id: nextId++ };
        const updated = [...prev, newWish];
        // 최대 개수 초과 시 가장 오래된 소원 제거
        return updated.slice(-MAX_VISIBLE);
      });
    }, WISH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* 슬라이드 진입 애니메이션 정의 */}
      <style>{`
        @keyframes wishSlideIn {
          from { opacity: 0; transform: translateY(1vh); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* 소원 피드 컨테이너 */}
      <div
        style={{
          position: 'fixed',
          top: '0vh',                // 헤더 아래에서 시작
          left: '7vw',
          width: '22vw',             // 햄버거 버튼 오른쪽 영역
          height: '80vh',            // 화면 높이의 70%
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end', // 소원을 아래부터 쌓음
          gap: '0.8vh',
          zIndex: 1,
          background: 'rgba(255, 255, 255, 0.1)', // 반투명 배경 박스
          borderRadius: '0.5vw',
          padding: '54.5vh 2.5vw',
          // 상단으로 갈수록 투명해지는 마스크
          maskImage: MASK_GRADIENT,
          WebkitMaskImage: MASK_GRADIENT,
        }}
      >
        {wishes.map((wish, index) => (
          <div
            key={wish.id}
            style={{
              animation: 'wishSlideIn 0.4s ease-out',
              color: 'rgba(255, 255, 255, 0.85)',
              fontSize: '0.9vw',
              lineHeight: 1.2,
              flexShrink: 0,         // 새 소원 추가 시 찌그러지지 않도록
              borderTop: index !== 0 ? '0.05vw solid rgba(255, 255, 255, 0.2)' : 'none',
              paddingTop: '1.3vh',
              marginTop: index !== 0 ? '0.5vh' : '0',
            }}
          >
            {/* 닉네임 */}
            <span style={{ color: '#f7d9a7', fontWeight: 700 }}>
              {wish.user}
            </span>
            {': '}
            {/* 소원 내용 */}
            {wish.text}
          </div>
        ))}
      </div>
    </>
  );
}
