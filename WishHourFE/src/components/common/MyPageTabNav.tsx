import { useNavigate } from 'react-router-dom';

// ============================================
// ✏️ 탭 버튼 크기 — 여기서 수정하세요
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

/** 탭 버튼 — 공통 */
const TAB_COMMON =
  'border border-b-0 border-[#59506f] font-ui cursor-pointer transition-all ' +
  'w-[24.4vw] rounded-t-[2.22vw] ' +
  'md:w-[14.6vw] md:rounded-t-[1.3vw] ' +
  'lg:w-[8.59vw] lg:rounded-t-[0.78vw]';

/** 탭 버튼 — 비활성 */
const TAB_INACTIVE =
  'bg-[rgba(125,116,141,0.82)] text-white ' +
  'h-[7.1vw] md:h-[4.25vw] lg:h-[2.5vw]';

/** 탭 버튼 — 활성 */
const TAB_ACTIVE = 'bg-[#e4c28f] text-[#3e3959] h-[8.875vw] md:h-[5.31vw] lg:h-[3.125vw]';

/** 탭 텍스트 크기 */
const TEXT_TAB = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';

// ============================================

export type TabKey = 'sent' | 'inbox' | 'settings';

export const MYPAGE_TAB_STORAGE_KEY = 'myPageActiveTab';

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'sent',     label: '보낸 소원' },
  { key: 'inbox',    label: '받은 소원' },
  { key: 'settings', label: '설정' },
];

type MyPageTabNavProps = {
  /** 현재 활성 탭 (MyPage에서 내부 전환 시 전달) */
  activeTab?: TabKey;
  /** 탭 클릭 핸들러 (전달하면 탭 전환, 미전달이면 /mypage로 네비게이션) */
  onTabChange?: (tab: TabKey) => void;
};

export default function MyPageTabNav({ activeTab, onTabChange }: MyPageTabNavProps) {
  const navigate = useNavigate();

  const handleTabClick = (tab: TabKey) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      window.sessionStorage.setItem(MYPAGE_TAB_STORAGE_KEY, tab);
      navigate('/mypage');
    }
  };

  return (
    <div
      className="flex items-end gap-[0.44vw] px-[1.1vw] md:gap-[0.26vw] md:px-[0.65vw] lg:gap-[0.156vw] lg:px-[0.39vw]"
      role="tablist"
      aria-label="마이페이지 탭"
    >
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.key}
          className={`${TAB_COMMON} ${TEXT_TAB} ${activeTab === tab.key ? TAB_ACTIVE : TAB_INACTIVE}`}
          onClick={() => handleTabClick(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
