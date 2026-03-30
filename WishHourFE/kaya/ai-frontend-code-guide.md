# AI에게 프론트 코드 요청할 때 쓰는 가이드

이 문서는 AI에게 프론트엔드 코드를 요청할 때, 내가 원하는 코드 스타일과 작성 원칙을 한 번에 전달하기 위한 기준 문서다.

---

## 기본 방향

나는 프론트 코드를 받을 때 다음 기준을 중요하게 본다.

- 인라인 스타일을 JSX 안에 직접 덕지덕지 넣지 말 것
- 수정이 쉬우도록 색상, 크기, 간격 같은 값은 상수나 토큰으로 분리할 것
- 반복되는 스타일은 공통 스타일로 묶어서 재사용할 것
- JSX는 가능한 한 **구조와 의미가 잘 보이게** 유지할 것
- 동적으로 바뀌는 스타일은 별도 함수로 분리할 것
- 타입스크립트 타입을 명확하게 작성할 것
- 주석은 “왜 이렇게 했는지” 이해되도록 자연스럽게 달 것
- 전체적으로 **리액트스럽고, 유지보수하기 좋은 구조**로 작성할 것

---

## 내가 선호하는 코드 스타일

### 1. 디자인 토큰 분리

색상, 간격, 폰트 크기, z-index, border-radius 같은 값은 코드 곳곳에 하드코딩하지 말고, 파일 상단에 const로 모아둘 것.
**JSX 안에서 값을 직접 쓰지 말고, 이름 있는 상수로 추출해야 수정이 쉽다.**

#### 방식 A — TOKENS 객체 (구조화)

```ts
const TOKENS = {
  color: {
    text: '#2a2535',
    cardBackground: 'rgba(255, 255, 255, 0.6)',
  },
  size: {
    inputHeight: '5vh',
    borderRadius: '0.3vw',
  },
} as const;
```

#### 방식 B — 개별 named const (수정 포인트 명확화)

값 하나하나를 named const로 추출하고, `// ✏️ 여기서 수정하세요` 섹션으로 묶는다.
어디를 고쳐야 하는지 한눈에 보이도록 수정 포인트를 상단에 집중시킨다.

```ts
// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// ============================================

// --- 카드 ---
const CARD_W      = '26vw';
const CARD_RADIUS = '0.4vw';

// --- 버튼 ---
const BTN_H      = '2.3vw';
const BTN_FONT   = '0.85vw';
const BTN_RADIUS = '0.2vw';
```

#### Tailwind 클래스 문자열도 const로 추출

Tailwind 반응형 클래스 조합이 길어지면 JSX 안에 직접 쓰지 않고 상수로 빼둔다.

```ts
// ❌ JSX 안에 직접 쓰면 찾기 어렵고 수정이 분산됨
<div className="h-[6.5vw] w-[14.8vw] md:h-[3.9vw] md:w-[8.8vw] lg:h-[2.3vw] lg:w-[5.2vw]" />

// ✅ 상단 const로 추출 — 수정 포인트 집중
const BTN_SIZE = 'h-[6.5vw] w-[14.8vw] md:h-[3.9vw] md:w-[8.8vw] lg:h-[2.3vw] lg:w-[5.2vw]';

<div className={BTN_SIZE} />
```

#### 색상 객체

관련 색상은 하나의 객체로 모은다.
색상을 조합한 그라디언트 등도 const로 추출한다.

```ts
const C = {
  primary:   '#322057',
  secondary: '#504c81',
  accent:    '#cd9c68',
} as const;

const CARD_BG = `linear-gradient(to bottom, ${C.primary}, ${C.secondary})`;
```

#### CSS 문자열 / 애니메이션도 const로

```ts
const SHADOW = '0 0 0.4vw 0.15vw rgba(236,196,151,0.5)';
const TRANSITION = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
```

### 2. 공통 스타일 먼저 만들기

input, select, textarea처럼 비슷한 스타일을 공유하는 요소는 공통 베이스 스타일을 먼저 만들고, 거기서 확장하는 형태를 선호한다.

```ts
const baseFieldStyle: CSSProperties = {
  width: '100%',
  borderRadius: TOKENS.size.borderRadius,
  boxSizing: 'border-box',
};

const inputStyle: CSSProperties = {
  ...baseFieldStyle,
  height: TOKENS.size.inputHeight,
};

const textareaStyle: CSSProperties = {
  ...baseFieldStyle,
  height: '16vh',
};
```

### 3. JSX 안에서 즉석 style 객체 최소화

이런 식은 별로 안 좋아한다.

```tsx
<button
  style={{
    width: '50%',
    height: '5vh',
    opacity: disabled ? 0.4 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
  }}
>
```

대신 이런 식으로 분리된 구조를 선호한다.

```ts
const styles = {
  submitButton: {
    width: '50%',
    height: '5vh',
  } satisfies CSSProperties,
};

const getSubmitButtonStyle = (disabled: boolean): CSSProperties => ({
  ...styles.submitButton,
  opacity: disabled ? 0.4 : 1,
  cursor: disabled ? 'not-allowed' : 'pointer',
});
```

### 4. 정적 스타일 / 동적 스타일 구분

- 바뀌지 않는 스타일은 `styles` 객체
- props나 상태에 따라 달라지는 스타일은 `getSomethingStyle()` 함수

이렇게 역할을 나눠서 작성해줄 것.

### 5. 컴포넌트 분리 기준

한 파일 안에 다 몰아넣기보다, 다음 기준으로 적절히 분리하는 걸 좋아한다.

- 메인 컨테이너 컴포넌트
- 하위 UI 컴포넌트
- 상수 / 토큰
- 스타일
- 타입

파일이 너무 길어지면 다음처럼 나누는 방식도 선호한다.

```text
WishPage.tsx
wishPage.styles.ts
wishPage.constants.ts
types.ts
```

---

## 타입스크립트 작성 방식

### 1. Props 타입 명확하게

```ts
type WishPageProps = {
  onClose: () => void;
};
```

### 2. 상수 배열에서 유니온 타입 추론 적극 활용

```ts
const CATEGORIES = [
  { code: 'PERSON', label: '사람' },
  { code: 'ANIMAL', label: '동물' },
] as const;

type CategoryCode = (typeof CATEGORIES)[number]['code'];
```

### 3. 스타일 객체는 `CSSProperties` 또는 `satisfies CSSProperties` 사용

```ts
const styles = {
  title: {
    textAlign: 'center',
    fontWeight: 700,
  } satisfies CSSProperties,
};
```

---

## 주석 스타일

주석은 너무 기계적으로 달지 말고, **읽는 사람이 흐름을 이해하기 쉽게** 달아줄 것.

좋아하는 방식:

```ts
// Step 1에서 "위하여!" 버튼 클릭 시 → Step 2로 이동
const handleStep1Submit = () => {
  if (!isStep1Valid) return;
  setStep(2);
};
```

이런 식으로 섹션 주석도 좋아한다.

```ts
// ============================================
// Step 1: 소원 대상과 카테고리 입력
// ============================================
```

다만 주석이 코드보다 더 시끄러워지진 않게, 필요한 곳 중심으로 달아주면 좋다.

---

## 내가 원하는 리액트스러운 코드의 특징

AI는 코드를 짤 때 아래 원칙을 최대한 반영해줬으면 좋겠다.

1. **상태 변화 흐름이 읽기 쉬울 것**
2. **핸들러 이름이 역할을 바로 드러낼 것**
3. **중복을 줄이고 수정 포인트가 명확할 것**
4. **스타일 구조가 체계적일 것**
5. **JSX가 길어져도 의미 단위로 잘 읽힐 것**
6. **추후 파일 분리하기 쉬운 구조일 것**

예를 들면 이런 이름을 선호한다.

- `handleSubmit`
- `handleSecondaryButtonClick`
- `handleWishButtonClick`
- `goToPreviousStep`
- `getSubmitButtonStyle`

---

## AI가 코드 작성할 때 지켜줬으면 하는 요청사항

아래 조건을 만족하는 방향으로 코드를 작성해줘.

### 필수
- React + TypeScript 기준으로 작성
- 인라인 스타일 남발하지 말기
- 수정하기 쉽도록 토큰화하기
- 반복 스타일은 공통화하기
- JSX 가독성 좋게 유지하기
- 타입 명확하게 작성하기
- 적절한 한국어 주석 달기

### 선호
- `styles` 객체와 동적 스타일 함수 분리
- 이벤트 핸들러를 의미 있는 이름으로 작성
- 큰 컴포넌트는 step/component 단위로 분리
- 필요하면 리팩토링 버전 전체 코드로 제공
- 기존 동작은 유지하면서 구조만 더 좋게 개선

### 응답 방식
AI는 답변할 때 아래 형태를 선호한다.

1. 먼저 어떤 기준으로 리팩토링했는지 짧게 설명
2. 그 다음 전체 코드를 한 번에 제공
3. 마지막에 무엇이 좋아졌는지 정리
4. 가능하면 추가 개선 포인트도 제안

---

## AI에게 바로 붙여넣을 수 있는 요청 템플릿

아래 템플릿을 그대로 사용해도 된다.

```md
이 코드 리팩토링해줘.

조건:
- React + TypeScript 기준
- 인라인 스타일 JSX 안에 직접 많이 쓰지 말고, 수정 쉽게 상수/토큰/스타일 객체로 분리
- 반복되는 스타일은 공통화
- 정적 스타일과 동적 스타일 분리
- 타입 명확하게 작성
- 주석도 적절히 달아줘
- 전체적으로 리액트스럽고 유지보수하기 좋은 구조로 개선
- 기존 동작은 유지

응답은
1. 리팩토링 기준 짧게 설명
2. 전체 코드
3. 좋아진 점 정리
순서로 줘
```

---

## 추가 요청 템플릿 예시

### 1. 파일 분리까지 원하는 경우

```md
이 코드 리팩토링해줘.

조건:
- React + TypeScript
- styles / constants / component 파일 분리한 실무형 구조로 제안
- 인라인 스타일 최소화
- 디자인 토큰 분리
- 타입 명확하게 작성
- 주석 달아줘
- 기존 UI/동작 유지
```

### 2. 주석을 많이 원하는 경우

```md
이 코드 리팩토링해줘.

조건:
- React + TypeScript
- 초보자도 이해할 수 있게 주석 자세히
- 왜 이렇게 나누는지도 설명
- 스타일은 토큰화하고 공통화
- JSX 가독성 좋게 정리
```

### 3. 가독성 위주로만 원하는 경우

```md
이 코드 정리해줘.

조건:
- 기능 변경 없이 가독성 위주 리팩토링
- 변수명, 함수명, 스타일 구조를 더 읽기 쉽게 개선
- JSX 안 즉석 스타일 최소화
- 너무 과한 추상화는 하지 말기
```

---

## 한 줄 요약

나는 AI가 프론트 코드를 작성할 때  
**“동작만 되는 코드”보다, 구조가 깔끔하고 수정하기 쉬운 코드”**를 더 원한다.

즉,
- 토큰화
- 공통화
- 타입 명확화
- JSX 단순화
- 리액트스러운 구조

이 다섯 가지를 특히 중요하게 반영해주면 좋다.
