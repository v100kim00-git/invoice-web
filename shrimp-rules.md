# Invoice Web Viewer — AI Agent 개발 지침

## 1. 프로젝트 개요

- **목적**: Notion DB 견적서를 링크 하나로 공유하고 PDF로 저장하는 MVP 웹 뷰어
- **스택**: Next.js 15.5.3 (App Router) + React 19 + TypeScript 5 + TailwindCSS v4 + shadcn/ui (new-york) + Zod v4 + @notionhq/client
- **인증 없음**: 모든 페이지 공개 접근, URL이 접근 권한

---

## 2. 디렉토리 구조 및 파일 배치 규칙

```
src/
├── app/
│   ├── invoice/[id]/
│   │   ├── page.tsx       ← Notion API 호출 RSC (서버 전용)
│   │   ├── error.tsx      ← 에러 폴백 ('use client' 필수)
│   │   └── loading.tsx    ← Skeleton UI (서버 컴포넌트)
│   ├── not-found.tsx      ← 전역 404 페이지
│   ├── layout.tsx         ← 루트 레이아웃 (lang="ko", Geist 폰트)
│   └── globals.css        ← @media print 규칙 포함
├── components/
│   ├── invoice/           ← 견적서 전용 컴포넌트 (Task 004 구현 대상)
│   │   ├── invoice-header.tsx
│   │   ├── invoice-meta.tsx
│   │   ├── invoice-table.tsx
│   │   ├── invoice-summary.tsx
│   │   ├── invoice-memo.tsx
│   │   ├── invoice-expired.tsx
│   │   └── pdf-download-button.tsx
│   └── ui/                ← shadcn/ui 자동 생성 파일 (직접 수정 금지)
├── lib/
│   ├── notion/
│   │   ├── client.ts      ← Notion SDK 초기화 (서버 전용)
│   │   └── parser.ts      ← Notion 응답 → Invoice 변환 + Zod 검증
│   ├── schemas/
│   │   └── invoice.schema.ts ← Zod 스키마 정의
│   ├── env.ts             ← 환경변수 Zod 검증 (getEnv() 함수)
│   └── utils.ts           ← shadcn cn() 유틸
└── types/
    └── invoice.ts         ← Invoice, InvoiceItem, Issuer, InvoiceStatus 타입
```

### 파일 배치 의사결정

| 새 파일 유형         | 위치                                                           |
| -------------------- | -------------------------------------------------------------- |
| 견적서 UI 컴포넌트   | `src/components/invoice/`                                      |
| shadcn 컴포넌트 추가 | `npx shadcn add <component>` 명령 사용 (직접 생성 금지)        |
| 새 타입 추가         | `src/types/invoice.ts` 에 추가                                 |
| 새 Zod 스키마 추가   | `src/lib/schemas/invoice.schema.ts` 에 추가                    |
| 새 환경변수 추가     | `src/lib/env.ts` 의 envSchema에 추가 후 `.env.local` 에도 추가 |
| 금액/날짜 포맷 유틸  | `src/lib/utils.ts` 에 추가                                     |

---

## 3. 데이터 플로우 (변경 불가)

```
Notion API 호출
  → src/lib/notion/client.ts (SDK 초기화, 페이지/관계 DB 조회)
  → src/lib/notion/parser.ts (응답 파싱 + invoiceSchema.parse() 검증)
  → Invoice 타입 반환
  → src/app/invoice/[id]/page.tsx RSC에서 수신
  → src/components/invoice/ 컴포넌트에 props로 전달
```

- **파서에서 Zod 검증 실패 시**: 반드시 `throw new Error(...)` — error.tsx 폴백으로 이동
- **존재하지 않는 페이지 ID**: `notFound()` 호출 (`next/navigation`) — not-found.tsx 표시

---

## 4. 환경변수 규칙

### 필수 환경변수 (`.env.local`)

```
NOTION_API_KEY=secret_...
NOTION_INVOICE_DB_ID=...
NOTION_ITEM_DB_ID=...
```

### 접근 방법

```typescript
// ✅ 올바른 방법 — getEnv() 사용
import { getEnv } from '@/lib/env'
const { NOTION_API_KEY } = getEnv()

// ❌ 금지 — process.env 직접 접근
const key = process.env.NOTION_API_KEY

// ❌ 절대 금지 — NEXT_PUBLIC_ 접두사 (브라우저 노출)
const key = process.env.NEXT_PUBLIC_NOTION_API_KEY
```

---

## 5. 서버/클라이언트 컴포넌트 규칙

| 파일                                             | 컴포넌트 유형               | 이유                          |
| ------------------------------------------------ | --------------------------- | ----------------------------- |
| `src/app/invoice/[id]/page.tsx`                  | 서버 (RSC)                  | Notion API 키 서버 전용       |
| `src/app/invoice/[id]/error.tsx`                 | 클라이언트 (`'use client'`) | reset() 함수 사용             |
| `src/components/invoice/pdf-download-button.tsx` | 클라이언트 (`'use client'`) | `window.print()` 브라우저 API |
| 나머지 `invoice/` 컴포넌트                       | 서버 컴포넌트               | props만 받아 렌더링           |

---

## 6. 견적서 상태별 렌더링 규칙 (F003)

| status     | Badge 색상 | 렌더링 동작                                  | PDF 버튼              |
| ---------- | ---------- | -------------------------------------------- | --------------------- |
| `'유효'`   | Green      | 전체 내용 표시                               | 활성화                |
| `'검토중'` | Yellow     | 전체 내용 표시                               | 활성화                |
| `'만료'`   | Red        | `<InvoiceExpired>` 만 표시, 금액/항목 비노출 | 비활성화 (`disabled`) |

```typescript
// ✅ 올바른 만료 조건 처리
if (invoice.status === '만료') {
  return <InvoiceExpired />
}
// 유효/검토중은 전체 렌더링
```

---

## 7. 레이아웃 규칙

### A4 레이아웃 컨테이너

```tsx
// ✅ 견적서 본문 컨테이너 — max-w-[210mm] 고정
<div className="mx-auto max-w-[210mm] p-8">
```

### PDF 인쇄 숨김

```tsx
// ✅ 인쇄 시 숨길 요소에 print-hidden 클래스 사용
<div className="print-hidden">
  <PdfDownloadButton />
</div>
```

- `globals.css`에 `.print-hidden { display: none !important; }` 이미 정의됨
- **절대 금지**: `@media print` 규칙을 개별 컴포넌트에 추가 — `globals.css` 에서만 관리

### @page 설정 (globals.css에 이미 정의됨)

```css
@media print {
  @page {
    size: A4;
    margin: 15mm;
  }
}
```

---

## 8. 금액/날짜 포맷 규칙

### 금액 포맷 (천 단위 콤마 + 원)

```typescript
// ✅ 올바른 방법
const formatCurrency = (amount: number): string =>
  `${amount.toLocaleString('ko-KR')}원`

// ❌ 금지 — 하드코딩
const formatted = `${amount},000원`
```

### 날짜 포맷

```typescript
// ✅ ISO 8601 → YYYY.MM.DD
const formatDate = (isoDate: string): string =>
  new Date(isoDate)
    .toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    .replace(/\. /g, '.')
    .replace('.', '.')
```

---

## 9. Notion API 파서 구현 규칙 (parser.ts)

### Notion 프로퍼티 타입별 추출

```typescript
// Title → string
page.properties['프로젝트명'].title[0]?.plain_text ?? ''

// Rich Text → string
page.properties['고객사명'].rich_text[0]?.plain_text ?? ''

// Date → string (ISO)
page.properties['발행일'].date?.start ?? ''

// Select → InvoiceStatus
page.properties['상태'].select?.name as InvoiceStatus

// Email → string
page.properties['발행자_이메일'].email ?? ''

// Phone → string | undefined
page.properties['발행자_연락처'].phone_number ?? undefined

// Number → number
page.properties['수량'].number ?? 0

// Formula (금액) → number
page.properties['금액'].formula?.number ?? 0
```

### Relation 처리 (항목 DB)

- `page.properties['항목'].relation` 배열로 항목 ID 목록 추출
- 각 항목 ID로 `NOTION_ITEM_DB_ID` DB에서 `pages.retrieve()` 호출
- 모든 항목을 `InvoiceItem[]`로 변환 후 소계/세금(10%)/합계 계산

### 검증 순서 (반드시 준수)

1. Notion 응답 파싱
2. `invoiceSchema.parse(data)` 호출
3. 검증 실패 시 `throw new Error('견적서 데이터 형식이 올바르지 않습니다')`

---

## 10. 에러 처리 규칙

### 에러 유형별 처리

| 에러 유형                      | 처리 방법              | 결과 페이지     |
| ------------------------------ | ---------------------- | --------------- |
| 존재하지 않는 Notion 페이지 ID | `notFound()` 호출      | `not-found.tsx` |
| Notion APIResponseError        | `throw error`          | `error.tsx`     |
| API 타임아웃 (10초 초과)       | `throw new Error(...)` | `error.tsx`     |
| Zod 검증 실패                  | `throw new Error(...)` | `error.tsx`     |

```typescript
// ✅ Notion API 404 처리
import { isNotionClientError, APIErrorCode } from '@notionhq/client'
import { notFound } from 'next/navigation'

if (isNotionClientError(error) && error.code === APIErrorCode.ObjectNotFound) {
  notFound()
}
throw error
```

### 타임아웃 설정

```typescript
// client.ts에서 Notion Client 초기화 시
const notion = new Client({
  auth: getEnv().NOTION_API_KEY,
  timeoutMs: 10_000, // 10초 고정
})
```

---

## 11. 타입 및 스키마 변경 규칙

- `src/types/invoice.ts` 타입 변경 시 → `src/lib/schemas/invoice.schema.ts` Zod 스키마 동시 수정 필수
- Zod 스키마 변경 시 → `src/lib/notion/parser.ts` 파서 로직도 동시 확인
- `InvoiceStatus` 값 변경 시 → `invoiceStatusSchema` enum + 상태별 렌더링 조건 동시 수정

---

## 12. 코드 품질 규칙

- **`any` 타입 사용 절대 금지** — TypeScript 컴파일 에러로 처리
- **컴포넌트 파일 200줄 이하** — 초과 시 하위 컴포넌트로 분리
- **`console.log` 절대 금지** — 빌드 전 반드시 제거
- **하드코딩된 값 금지** — 세금율(0.1), 타임아웃(10000) 등은 상수로 정의
- **들여쓰기 2칸**, camelCase/PascalCase 준수

---

## 13. 검증 명령어

```bash
npm run typecheck    # TypeScript 오류 확인 (any 타입 포함)
npm run lint         # ESLint 오류 확인
npm run format:check # Prettier 포맷 확인
npm run check-all    # 위 3가지 통합 실행
npm run build        # 프로덕션 빌드 검증
```

- **작업 완료 전 반드시 `npm run check-all` 통과 확인**

---

## 14. 금지 사항 요약

| 금지 항목                                 | 이유                                   |
| ----------------------------------------- | -------------------------------------- |
| `NEXT_PUBLIC_` 환경변수                   | Notion API 키 브라우저 노출            |
| `process.env` 직접 접근                   | `getEnv()`로만 접근 (런타임 검증 보장) |
| `src/components/ui/` 직접 수정            | shadcn CLI 자동 생성 파일              |
| `@media print` 개별 컴포넌트 추가         | `globals.css` 에서만 관리              |
| `any` 타입                                | TypeScript 타입 안전성 위반            |
| `console.log`                             | 프로덕션 코드 오염                     |
| 컴포넌트 200줄 초과                       | 가독성/유지보수성 저하                 |
| 서버 컴포넌트에서 `window` 접근           | 서버 사이드 런타임 오류                |
| Notion API를 클라이언트 컴포넌트에서 호출 | API 키 노출 위험                       |
