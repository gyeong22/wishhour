# AI에게 반응형 전환 요청할 때 쓰는 가이드

이 문서는 AI에게 기존 페이지를 반응형으로 전환해달라고 요청할 때, 일관된 기준으로 작업하기 위한 가이드다.
모범 답안: `src/pages/LoginPage.tsx`

---

## 핵심 원칙

### 1. Tailwind CSS만 사용

- 인라인 `style` 객체, TOKENS 상수, 별도 CSS 파일 사용 금지
- 모든 스타일은 Tailwind 클래스 (arbitrary value `[]` 포함)로 작성
- 유일한 예외: FormCard처럼 CSS 모듈 기본값을 무효화해야 할 때 `style={{ padding: 0 }}`

### 2. 모바일 퍼스트 + 3단 브레이크포인트

| 접두사 | 최소 너비 | 대상 |
|--------|----------|------|
| (없음) | 0px | 모바일 (스마트폰) |
| `md:` | 768px | 태블릿 |
| `lg:` | 1024px | 데스크톱 (기존 디자인) |

**작성 순서**: 모바일 → `md:` → `lg:` 순으로 클래스를 나열한다.

### 3. 비율 유지 — 배율 기반 환산

기존 데스크톱 디자인의 vw 값을 기준으로, 카드(또는 컨테이너) 너비 배율에 맞춰 모바일/태블릿 값을 계산한다.

**배율 계산 공식:**

```
모바일 값 = 데스크톱 vw 값 × (모바일 카드 vw ÷ 데스크톱 카드 vw)
태블릿 값 = 데스크톱 vw 값 × (태블릿 카드 vw ÷ 데스크톱 카드 vw)
```

**LoginPage 예시:**

| 화면 | 카드 너비 | 배율 |
|------|----------|------|
| 모바일 | `75vw` | ×2.84 (75 ÷ 26.39) |
| 태블릿 | `45vw` | ×1.7 (45 ÷ 26.39) |
| 데스크톱 | `26.39vw` | ×1 (원본) |

**적용 예시 — 버튼 높이:**

```
데스크톱: 2.3vw
태블릿:   2.3 × 1.7  = 3.9vw
모바일:   2.3 × 2.84 = 6.5vw
```

```tsx
className="h-[6.5vw] md:h-[3.9vw] lg:h-[2.3vw]"
```

> 모든 내부 요소(폰트, 간격, 버튼, 아이콘 등)에 동일 배율을 적용해야
> 카드 내부 비율이 데스크톱과 동일하게 유지된다.

### 4. 단위는 vw 통일

- 모든 브레이크포인트에서 `vw` 단위를 사용한다.
- `px`, `rem` 등 고정 단위는 사용하지 않는다 (비율이 깨짐).
- 유일한 예외: `calc()` 안에서 `vh`와 조합하는 경우.

---

## 공통 컴포넌트 처리 방법

### FormCard (CSS 모듈 패딩 충돌 해결)

FormCard는 `FormCard.module.css`에 기본 패딩이 있다. Tailwind 클래스로 패딩을 제어하려면:

```tsx
<FormCard
  className="..."
  style={{ padding: 0 }}  // CSS 모듈 기본 패딩 무효화
>
  {/* 내부 div에서 반응형 패딩 직접 제어 */}
  <div className="px-[4.7vw] py-[6.3vw] md:px-[2.8vw] md:py-[3.8vw] lg:px-[1.67vw] lg:py-[2.22vw]">
    ...
  </div>
</FormCard>
```

### Input 컴포넌트

`src/components/ui/Input.tsx`는 이미 반응형으로 전환 완료.
내부에 3단 반응형 값이 적용되어 있으므로, 페이지에서는 `labelClassName`과 `inputClassName`만 넘기면 된다.

```tsx
<Input
  labelClassName="w-[11vw] md:w-[6.6vw] lg:w-[3.89vw] text-left"
  inputClassName="w-full"
/>
```

### GoldButton 컴포넌트

`className` prop으로 크기/폰트/라운딩을 반응형으로 전달한다.

```tsx
<GoldButton
  className="h-[6.5vw] w-[14.8vw] rounded-[0.6vw] text-[2.4vw] md:h-[3.9vw] md:w-[8.8vw] md:rounded-[0.34vw] md:text-[1.4vw] lg:h-[2.3vw] lg:w-[5.2vw] lg:rounded-[0.2vw] lg:text-[0.85vw]"
>
```

---

## 에러 메시지 등 동적 요소 처리

카드 크기가 변하지 않도록, 조건부 렌더링 대신 `visible`/`invisible`로 공간을 항상 확보한다.

```tsx
{/* ❌ 카드 크기가 변함 */}
{message ? <p>{message}</p> : null}

{/* ✅ 공간 확보 — 카드 크기 고정 */}
<p className={message ? 'visible' : 'invisible'}>
  {message || '\u00A0'}
</p>
```

---

## 전환 작업 순서

페이지를 반응형으로 전환할 때 아래 순서를 따른다.

1. **기존 스타일 방식 파악** — TOKENS/styles 객체, CSS 파일, 인라인 스타일 확인
2. **데스크톱 vw 값 추출** — 기존 코드에서 사용 중인 vw 값 목록 정리
3. **카드/컨테이너 배율 결정** — 모바일·태블릿 카드 너비 결정 후 배율 계산
4. **Tailwind 클래스로 1:1 치환** — 데스크톱 값을 `lg:` 접두사로, 배율 적용한 값을 기본/`md:`로
5. **레거시 코드 제거** — TOKENS, styles 객체, 사용하지 않는 CSS 파일 삭제
6. **디자인 확인** — 세 브레이크포인트에서 비율이 동일한지 확인

---

## AI에게 바로 붙여넣을 수 있는 요청 템플릿

```md
이 페이지를 반응형으로 전환해줘.

조건:
- 모범답안: src/pages/LoginPage.tsx 참고
- Tailwind CSS만 사용 (인라인 style, TOKENS, 별도 CSS 파일 제거)
- 모바일 퍼스트: 기본(모바일) → md:(태블릿) → lg:(데스크톱)
- 데스크톱 기존 디자인의 vw 값을 기준으로 배율 환산
- 모든 요소의 카드 내부 비율이 데스크톱과 동일하게 유지
- 단위는 vw 통일
- 에러 메시지 등 동적 요소는 visible/invisible로 공간 확보
- FormCard 사용 시 style={{ padding: 0 }}으로 기본 패딩 무효화
- 사용하지 않는 레거시 CSS 파일은 삭제

응답은
1. 배율 계산 근거 짧게 설명
2. 전체 코드
3. 삭제한 파일 목록
순서로 줘
```

---

## HomeHero 패턴 — 씬 스케일 기반 반응형

> 모범 답안: `src/sections/home/HomeHero.tsx`

LoginPage 패턴(Tailwind 클래스 직접 환산)과 달리, HomeHero는 **CSS 변수 + transform scale** 로 반응형을 구현한다.
애니메이션이 포함된 복잡한 씬, 혹은 전체 씬을 한꺼번에 축소해야 하는 경우에 적합하다.

---

### 1. CSS 변수로 브레이크포인트별 배율 주입

컴포넌트 내부에 `<style>` 태그를 삽입해 `:root`에 CSS 변수를 정의한다.
브라우저가 global하게 적용하므로 하위 요소 어디서나 참조 가능하다.

```tsx
const HERO_SCALE_CSS = `
  :root { --h: 2.55; --scene-s: 0.5; --scene-ty: 15vh; }
  @media (min-width: 768px)  { :root { --h: 1.9;  --scene-s: 0.55; --scene-ty: 0vh; } }
  @media (min-width: 1024px) { :root { --h: 1;    --scene-s: 1;    --scene-ty: 0vh; } }
`;

// JSX 안에서
<style>{HERO_SCALE_CSS}</style>
```

| 변수 | 역할 |
|------|------|
| `--h` | 내부 요소 vw 배율 (데스크톱=1, 모바일=2.55) |
| `--scene-s` | 씬 전체 transform scale |
| `--scene-ty` | 씬 세로 오프셋 (translateY) |

---

### 2. s() 헬퍼 — vw × CSS 변수로 자동 배율

```tsx
const s = (v: string) => `calc(${v} * var(--h))`;
```

데스크톱 기준 vw 값을 한 번만 쓰면, `--h` 변수가 브레이크포인트별로 자동 스케일링한다.
Tailwind 클래스를 3번 쓰는 대신 inline style 1개로 반응형을 구현한다.

```tsx
// ✅ 데스크톱 vw 값만 쓰면 모바일·태블릿 자동 환산
style={{ width: s('8vw'), height: s('5.9vw') }}

// 결과 (모바일): calc(8vw * 2.55) = 약 20.4vw
// 결과 (데스크톱): calc(8vw * 1) = 8vw
```

---

### 3. 씬 컨테이너 — transform으로 전체 씬 축소

```tsx
<div
  style={{
    position: 'fixed',
    top: 0, left: 0,
    width: '100vw', height: '100vh',
    transform: 'scale(var(--scene-s)) translateY(var(--scene-ty))',
    transformOrigin: '50% 100%',  // 하단 중앙 기준으로 축소
  }}
>
  {/* 씬 내부 요소들 */}
</div>
```

- `transformOrigin: '50% 100%'` → 화면 하단 중앙을 기준으로 축소되어 빌딩이 제자리에 유지됨
- 씬 전체가 한 번에 스케일되므로, 내부 요소들은 데스크톱 크기 그대로 작성해도 됨

---

### 4. fixed + transform = containing block 변경

씬 컨테이너에 `transform`이 있으면, 내부의 `position: fixed` 자식은 **viewport 대신 씬 컨테이너 기준**으로 위치한다.

```tsx
// 씬 컨테이너: transform 있음 → 자식 fixed의 containing block
<div style={{ position: 'fixed', transform: 'scale(...)' }}>
  {/* 이 안의 fixed 요소는 씬 컨테이너(= 전체 화면) 기준으로 배치됨 */}
  <div style={{ position: 'fixed', bottom: 0, left: '50%' }}>
    {/* 화면 하단 중앙에 고정 */}
  </div>
</div>
```

> ⚠️ 씬 컨테이너 밖에 fixed 요소를 배치할 때는 transform이 없는 별도 wrapper를 사용해야 한다.

---

### 5. Portal — Layout overflow:hidden 우회

부모 Layout에 `overflow: hidden`이 있으면, 이론상 `position: fixed`는 영향받지 않아야 하지만
실제 브라우저에서 씬 컨테이너가 clip되는 경우가 있다.
이때 `createPortal`로 body 직접 하위에 렌더링하면 해결된다.

```tsx
import { createPortal } from 'react-dom';

// ❌ Layout overflow:hidden에 clip될 수 있음
<div style={{ position: 'fixed', ... }}>...</div>

// ✅ body 바로 아래 렌더링 — overflow 영향 없음
{createPortal(
  <div style={{ position: 'fixed', ... }}>...</div>,
  document.body
)}
```

---

### 6. 모바일 캐러셀 전환 패턴

모바일에서는 원경(축소된 전체 씬)을 클릭하면 fullscreen 캐러셀로 전환된다.

```tsx
const [zoomed, setZoomed] = useState(false);

// 원경 씬 (항상 렌더링, 모바일에서 display:none으로 숨김)
<div style={{ display: zoomed ? 'none' : 'block', ... }}>
  {/* 클릭 오버레이 — 데스크톱에서 숨김 */}
  {!zoomed && (
    <div className="absolute inset-0 lg:hidden" onClick={handleSceneClick} />
  )}
</div>

// 캐러셀 (zoomed=true + 모바일만)
{zoomed && (
  <div className="fixed inset-0 lg:hidden">
    {/* 슬라이드 3개 */}
  </div>
)}
```

- `lg:hidden` — 데스크톱에서 클릭 오버레이·캐러셀 모두 숨김
- 데스크톱에서는 항상 원경(scale 1) 표시, 캐러셀 없음

---

### 7. inline style + Tailwind 혼합 (이 패턴에서의 예외)

s() 헬퍼로 계산이 필요한 값은 inline style, 나머지는 Tailwind 클래스를 사용한다.

```tsx
// 빌딩 외형 크기 — 씬 스케일과 별개로 브레이크포인트별 직접 지정
const BUILDING_SIZE = 'h-[65%] w-[65%] md:h-[75%] md:w-[48%] lg:h-[70%] lg:w-[25%]';

<div
  className={`fixed bottom-0 left-1/2 ${BUILDING_SIZE}`}
  style={{
    transform: 'translateX(-50%)',
    background: BUILDING_BG,       // 그라디언트 등 동적 값
    borderRadius: s(BUILDING_RADIUS),  // s() 헬퍼 필요한 값
  }}
/>
```

---

## 참고: LoginPage 배율 환산표

아래는 LoginPage에서 사용한 실제 환산 값이다. 다른 페이지 전환 시 참고용.

| 요소 | 데스크톱 (lg) | 태블릿 (md, ×1.7) | 모바일 (×2.84) |
|------|-------------|-------------------|---------------|
| 카드 max-width | 26.39vw | 45vw | 75vw |
| 카드 padding-x | 1.67vw | 2.8vw | 4.7vw |
| 카드 padding-y | 2.22vw | 3.8vw | 6.3vw |
| 타이틀 font-size | 2.5vw | 4.3vw | 7.1vw |
| 타이틀 margin-bottom | 2.22vw | 3.8vw | 6.3vw |
| 본문 font-size | 0.83vw | 1.4vw | 2.4vw |
| 버튼 width | 5.2vw | 8.8vw | 14.8vw |
| 버튼 height | 2.3vw | 3.9vw | 6.5vw |
| 버튼 font-size | 0.85vw | 1.4vw | 2.4vw |
| 소셜 버튼 size | 2.78vw | 4.7vw | 7.9vw |
| 소셜 font-size | 0.97vw | 1.7vw | 2.8vw |
| 구분선 margin-y | 1.39vw | 2.4vw | 3.9vw |
| 체크박스 size | 0.83vw | 1.4vw | 2.4vw |
| gap (기본) | 0.83vw | 1.4vw | 2.4vw |
| gap (소셜) | 1.67vw | 2.8vw | 4.7vw |