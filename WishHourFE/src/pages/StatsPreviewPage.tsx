import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import {
  fetchCategoryCountView,
  fetchCountryCountView,
  fetchEventMeta,
  fetchStatsHourly,
  fetchStatsOverview,
  fetchStatsTimeline,
} from '../features/stats/api';
import type {
  CategoryCountView,
  CountryCountView,
  EventMeta,
  StatsHourlyPoint,
  StatsOverview,
  StatsTimelinePoint,
} from '../features/stats/types';

type RecipientFilter = 'ALL' | 'USER' | 'TARGET';

const pageStyle: CSSProperties = {
  minHeight: '100dvh',
  padding: '32px',
  background: '#f8fafc',
  color: '#0f172a',
};

const panelStyle: CSSProperties = {
  background: '#ffffff',
  border: '1px solid #dbe2e8',
  borderRadius: '18px',
  padding: '20px',
  boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
};

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '14px',
};

const cellStyle: CSSProperties = {
  borderBottom: '1px solid #e2e8f0',
  padding: '10px 8px',
  textAlign: 'left',
};
const PREVIEW_REFRESH_MS = 10000;

function resolvePreviewEventId(events: EventMeta[]): number | null {
  if (events.length === 0) {
    return null;
  }

  const activeEvent = events.find((event) => event.active);
  if (activeEvent) {
    return activeEvent.eventId;
  }

  return events[0].eventId;
}

function toRecipientType(filter: RecipientFilter): 'USER' | 'TARGET' | undefined {
  return filter === 'ALL' ? undefined : filter;
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section style={panelStyle}>
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '20px', fontWeight: 800 }}>{title}</div>
        <div style={{ marginTop: '4px', fontSize: '14px', color: '#475569' }}>{description}</div>
      </div>
      {children}
    </section>
  );
}

function SimpleTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: Array<Array<string | number>>;
}) {
  if (rows.length === 0) {
    return <div style={{ color: '#64748b' }}>데이터가 없습니다.</div>;
  }

  return (
    <table style={tableStyle}>
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header} style={{ ...cellStyle, fontWeight: 800, color: '#334155' }}>
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={`${rowIndex}-${row.join('-')}`}>
            {row.map((value, columnIndex) => (
              <td key={`${rowIndex}-${columnIndex}`} style={cellStyle}>
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * 로컬 개발 중 통계 숫자를 "대충이라도 계속 눈으로 보기 위한" 미리보기 페이지.
 *
 * 의도:
 * - 기존 홈/서치/마이페이지에는 영향 주지 않기
 * - dev 서버에서만 숨김 주소로 들어가 확인하기
 * - 차트 라이브러리 없이 표/카드 형태로 응답을 빠르게 눈검사하기
 *
 * 중요:
 * - 이 페이지는 정식 통계 상세화면이 아니다.
 * - 사용자에게 공개할 UX를 다듬는 목적이 아니라,
 *   개발 중 응답 숫자와 집계 방향이 맞는지 확인하는 목적이다.
 * - 필요하면 팀원에게 URL을 직접 전달해서 "같이 숫자만 확인"하는 용도로 사용한다.
 * - 운영/스테이징에서는 `VITE_ENABLE_STATS_PREVIEW=true`일 때만 route가 열린다.
 */
export default function StatsPreviewPage() {
  const [eventId, setEventId] = useState<number>(1);
  const [countryId, setCountryId] = useState<number>(410);
  const [hours, setHours] = useState<number>(24);
  const [recipientType, setRecipientType] = useState<RecipientFilter>('ALL');
  const [overview, setOverview] = useState<StatsOverview | null>(null);
  const [timeline, setTimeline] = useState<StatsTimelinePoint[]>([]);
  const [hourly, setHourly] = useState<StatsHourlyPoint[]>([]);
  const [countries, setCountries] = useState<CountryCountView[]>([]);
  const [categories, setCategories] = useState<CategoryCountView[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiRecipientType = useMemo(() => toRecipientType(recipientType), [recipientType]);

  async function loadPreview() {
    setLoading(true);
    setError(null);

    try {
      const [nextOverview, nextTimeline, nextHourly, nextCountries, nextCategories] = await Promise.all([
        fetchStatsOverview(eventId),
        fetchStatsTimeline(eventId, Math.min(Math.max(hours, 1), 168)),
        fetchStatsHourly({
          eventId,
          hours,
          recipientType: apiRecipientType,
        }),
        fetchCountryCountView(eventId, apiRecipientType),
        fetchCategoryCountView(eventId, countryId, apiRecipientType),
      ]);

      setOverview(nextOverview);
      setTimeline(nextTimeline);
      setHourly(nextHourly);
      setCountries(nextCountries);
      setCategories(nextCategories);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : '통계 미리보기 로드 실패';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      try {
        const events = await fetchEventMeta();
        const resolvedEventId = resolvePreviewEventId(events);

        if (!cancelled && resolvedEventId != null) {
          setEventId(resolvedEventId);
        }
      } catch {
        // 초기 eventId 자동 선택에 실패해도 수동 입력으로 볼 수 있게 조용히 무시한다.
      }
    }

    void initialize();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    void loadPreview();
    const intervalId = window.setInterval(() => {
      void loadPreview();
    }, PREVIEW_REFRESH_MS);

    return () => {
      window.clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, countryId, hours, apiRecipientType]);

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gap: '20px' }}>
        <section style={panelStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '30px', fontWeight: 900 }}>Stats Preview</div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: '#fee2e2',
                    color: '#991b1b',
                    fontSize: '12px',
                    fontWeight: 900,
                    letterSpacing: '0.08em',
                  }}
                >
                  DEV ONLY
                </span>
              </div>
              <div style={{ marginTop: '6px', color: '#475569' }}>
                기존 FE 화면에 영향 없이 dev에서만 숫자를 계속 확인하는 숨김 통계 페이지입니다.
              </div>
              <div style={{ marginTop: '10px', color: '#64748b', fontSize: '13px' }}>
                접속 주소: <code>http://localhost:5173/__preview/stats</code>
              </div>
              <div style={{ marginTop: '6px', color: '#64748b', fontSize: '13px' }}>
                배포 환경에서는 <code>VITE_ENABLE_STATS_PREVIEW=true</code> 일 때만 이 주소가 열린다.
              </div>
              <div style={{ marginTop: '6px', color: '#64748b', fontSize: '13px' }}>
                필터 변경 시 즉시 재조회되고, 열린 동안 10초마다 자동 새로고침됩니다.
              </div>
              <div
                style={{
                  marginTop: '12px',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  background: '#fff7ed',
                  color: '#9a3412',
                  fontSize: '13px',
                  fontWeight: 700,
                }}
              >
                개발/확인용 페이지입니다. 정식 통계 상세화면이 아니라, 집계 숫자를 팀원끼리 빠르게 검증하려고 만든
                숨김 미리보기입니다.
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadPreview()}
              style={{
                border: 'none',
                borderRadius: '12px',
                padding: '12px 18px',
                background: '#111827',
                color: '#fff',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {loading ? '불러오는 중...' : '새로고침'}
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px',
              marginTop: '20px',
            }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontWeight: 700 }}>
              Event ID
              <input
                type="number"
                value={eventId}
                onChange={(event) => setEventId(Number(event.target.value))}
                style={{ padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '10px' }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontWeight: 700 }}>
              Country ID
              <input
                type="number"
                value={countryId}
                onChange={(event) => setCountryId(Number(event.target.value))}
                style={{ padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '10px' }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontWeight: 700 }}>
              Hours
              <input
                type="number"
                min={1}
                max={168}
                value={hours}
                onChange={(event) => setHours(Number(event.target.value))}
                style={{ padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '10px' }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontWeight: 700 }}>
              Recipient
              <select
                value={recipientType}
                onChange={(event) => setRecipientType(event.target.value as RecipientFilter)}
                style={{ padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '10px' }}
              >
                <option value="ALL">ALL</option>
                <option value="USER">USER</option>
                <option value="TARGET">TARGET</option>
              </select>
            </label>
          </div>

          {error ? (
            <div
              style={{
                marginTop: '16px',
                padding: '12px 14px',
                borderRadius: '12px',
                background: '#fee2e2',
                color: '#991b1b',
                fontWeight: 700,
              }}
            >
              {error}
            </div>
          ) : null}
        </section>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
          }}
        >
          <div style={panelStyle}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Overview Total</div>
            <div style={{ marginTop: '8px', fontSize: '38px', fontWeight: 900 }}>{overview?.total ?? '-'}</div>
          </div>
          <div style={panelStyle}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Timeline Points</div>
            <div style={{ marginTop: '8px', fontSize: '38px', fontWeight: 900 }}>{timeline.length}</div>
          </div>
          <div style={panelStyle}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Hourly Points</div>
            <div style={{ marginTop: '8px', fontSize: '38px', fontWeight: 900 }}>{hourly.length}</div>
          </div>
          <div style={panelStyle}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Countries</div>
            <div style={{ marginTop: '8px', fontSize: '38px', fontWeight: 900 }}>{countries.length}</div>
          </div>
          <div style={panelStyle}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Categories</div>
            <div style={{ marginTop: '8px', fontSize: '38px', fontWeight: 900 }}>{categories.length}</div>
          </div>
        </section>

        <Section
          title="Hourly"
          description="시간대별 추이를 표 형태로 계속 보게 해두는 미리보기다. 차트 라이브러리 없이 숫자 검증만 우선하고, 디자인은 정식 화면에서 다시 잡는다."
        >
          <SimpleTable
            headers={['bucketHour', 'wishCount']}
            rows={hourly.map((row) => [row.bucketHour, row.wishCount])}
          />
        </Section>

        <Section
          title="Countries"
          description="나라별 누적 집계다. recipientType을 USER/TARGET으로 바꿔 차이가 나는지 보기 좋다. 제품용 컴포넌트라기보다 확인용 표에 가깝다."
        >
          <SimpleTable
            headers={['countryId', 'countryName', 'wishCount']}
            rows={countries.map((row) => [row.countryId, row.countryName, row.wishCount])}
          />
        </Section>

        <Section
          title="Categories"
          description="선택한 countryId 기준 카테고리 집계다. 현재는 TARGET 쪽을 볼 때 의미가 가장 크다. 정식 화면 이전 단계라 숫자 확인 위주로만 둔다."
        >
          <SimpleTable
            headers={['categoryId', 'categoryName', 'wishCount']}
            rows={categories.map((row) => [row.categoryId, row.categoryName, row.wishCount])}
          />
        </Section>

        <Section
          title="Timeline"
          description="Redis timeline 응답은 raw JSON으로 바로 보는 쪽이 가장 빠르다."
        >
          <pre
            style={{
              margin: 0,
              padding: '16px',
              borderRadius: '12px',
              background: '#0f172a',
              color: '#e2e8f0',
              overflowX: 'auto',
              fontSize: '13px',
            }}
          >
            {JSON.stringify(timeline, null, 2)}
          </pre>
        </Section>
      </div>
    </div>
  );
}
