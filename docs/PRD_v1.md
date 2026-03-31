# QuoteView — 견적서 웹 뷰어 MVP PRD

> **버전**: 1.0.0 | **작성일**: 2026-03-28 | **상태**: 초안

---

## 1. 개요

### 프로젝트 목표

노션(Notion) 데이터베이스에 입력된 견적서를 클라이언트가 별도 계정 없이
웹 링크 하나로 확인하고, PDF로 저장할 수 있는 최소 기능 제품(MVP)을 구축한다.

> **비유**: 구글 문서의 "링크로 공유"와 동일한 UX — 링크를 받은 사람은 로그인 없이 바로 내용을 확인한다.

### 타겟 사용자

| 역할           | 설명                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------- |
| **작성자**     | 노션에서 견적서를 작성하고 링크를 클라이언트에게 전달하는 프리랜서 / 소규모 에이전시 담당자 |
| **클라이언트** | 링크를 받아 견적 내용을 확인하고 PDF를 저장하는 고객사 담당자                               |

### 성공 지표 (MVP 기준)

| 지표                        | 목표값                         |
| --------------------------- | ------------------------------ |
| 견적서 페이지 첫 로드 LCP   | < 2초                          |
| PDF 출력 성공률             | > 95%                          |
| TypeScript / ESLint 오류    | 0개                            |
| Notion API 에러 핸들링 커버 | 404 / 만료 / 네트워크 오류 3종 |

---

## 2. 사용자 스토리

### 작성자 관점

```
AS 견적서 작성자
I WANT 노션 DB에 항목을 입력하면 자동으로 웹 링크가 생성되길
SO THAT 클라이언트에게 별도 파일 없이 링크만 공유할 수 있다
```

```
AS 견적서 작성자
I WANT 견적서 상태(유효/만료/검토중)를 노션에서 관리하길
SO THAT 만료된 견적서를 클라이언트가 열었을 때 내용이 보이지 않는다
```

### 클라이언트 관점

```
AS 견적서 수신 클라이언트
I WANT 링크를 열면 견적 내용을 한눈에 확인하길
SO THAT 별도 로그인이나 앱 설치 없이 내용을 볼 수 있다
```

```
AS 견적서 수신 클라이언트
I WANT PDF 다운로드 버튼을 클릭하면 견적서를 저장하길
SO THAT 내부 결재나 보관 용도로 사용할 수 있다
```

---

## 3. 기능 명세

### 3-1. Notion 데이터 연동

#### 연동 방식

- Notion Integration API (`@notionhq/client`) 사용
- 서버 컴포넌트(RSC)에서만 호출 — API 키 클라이언트 노출 없음
- Next.js `fetch` cache 옵션으로 60초 캐시 적용

#### 견적서 데이터베이스 필드 스펙

| 필드명 (Notion) | 타입      | 필수 | 설명                          |
| --------------- | --------- | ---- | ----------------------------- |
| 프로젝트명      | Title     | O    | 견적서 제목                   |
| 고객사명        | Rich Text | O    | 수신 고객사                   |
| 발행일          | Date      | O    | 견적서 발행 날짜              |
| 만료일          | Date      | O    | 견적서 유효 기간 종료일       |
| 상태            | Select    | O    | 유효 / 만료 / 검토중          |
| 항목            | Relation  | O    | 견적 항목 목록 (항목 DB 참조) |
| 메모            | Rich Text | -    | 추가 안내 사항                |
| 발행자\_이름    | Rich Text | O    | 발행자 성명                   |
| 발행자\_이메일  | Email     | O    | 발행자 이메일                 |
| 발행자\_연락처  | Phone     | -    | 발행자 전화번호               |

#### 항목(Line Item) 데이터베이스 필드 스펙

| 필드명 | 타입                  | 설명           |
| ------ | --------------------- | -------------- |
| 품목명 | Title                 | 서비스/제품명  |
| 수량   | Number                | 개수           |
| 단가   | Number                | 단위 금액 (원) |
| 금액   | Formula (수량 x 단가) | 자동 계산      |

---

### 3-2. 웹 뷰어 페이지 (`/invoice/[id]`)

#### URL 구조

```
/invoice/[notionPageId]
```

- `notionPageId`: Notion 페이지 32자리 UUID (하이픈 포함 가능)

#### 레이아웃 구성

```
┌─────────────────────────────────┐
│  [화면 전용] 헤더 + PDF 버튼     │
├─────────────────────────────────┤
│  견적서 본문 (A4 비율 컨테이너)  │
│  ├── 발행자 정보 (좌) + 상태 Badge (우)
│  ├── 고객사명 / 프로젝트명
│  ├── 발행일 / 만료일
│  ├── 항목 테이블
│  │    품목명 | 수량 | 단가 | 금액
│  ├── 합계 영역 (소계 / 세금10% / 합계)
│  └── 메모 (있을 경우)
└─────────────────────────────────┘
```

#### 견적서 상태 Badge

| 상태   | 색상   | 동작                                   |
| ------ | ------ | -------------------------------------- |
| 유효   | Green  | 전체 내용 표시                         |
| 검토중 | Yellow | 전체 내용 표시                         |
| 만료   | Red    | 안내 메시지만 표시, 금액 데이터 비노출 |

---

### 3-3. PDF 다운로드

- 브라우저 `window.print()` API 사용 (별도 서버 렌더링 불필요)
- `@media print` CSS로 화면 전용 요소 숨김 처리
- 파일명 자동 지정: `document.title` 을 `invoice-[프로젝트명]-[발행일]` 로 설정

#### print 미디어 숨김 대상

```css
@media print {
  .no-print {
    display: none;
  }
  .invoice-container {
    box-shadow: none;
  }
}
```

---

### 3-4. 에러 & 만료 처리

| 케이스            | 처리 방법                                                          |
| ----------------- | ------------------------------------------------------------------ |
| 존재하지 않는 ID  | Next.js `notFound()` → 404 페이지                                  |
| 만료된 견적서     | 상태 Badge + "견적 기간이 만료되었습니다" 메시지 표시, 금액 비노출 |
| Notion API 오류   | `error.tsx` 에서 "일시적인 오류" 안내                              |
| 네트워크 타임아웃 | 10초 초과 시 timeout 에러 처리                                     |

---

## 4. 화면 흐름

```mermaid
flowchart TD
    A([작성자: 노션 DB 입력]) --> B[Notion 페이지 생성]
    B --> C["웹 링크 생성: /invoice/notionPageId"]
    C --> D([작성자: 링크 클라이언트에 공유])

    D --> E([클라이언트: 링크 접속])
    E --> F{Notion API 조회}

    F -->|404 없는 ID| G[404 페이지]
    F -->|API 오류| H[에러 페이지]
    F -->|성공| I{견적서 상태 확인}

    I -->|만료| J[만료 안내 메시지 / 금액 데이터 비노출]
    I -->|유효 또는 검토중| K[견적서 웹 뷰어 렌더링]

    K --> L{클라이언트 액션}
    L -->|PDF 다운로드 클릭| M[window.print 실행 / A4 인쇄 레이아웃]
    L -->|페이지 이탈| N([종료])
    M --> N
```

---

## 5. 데이터 모델

### TypeScript Interface

```typescript
// src/types/invoice.ts

/** 견적서 항목 (Line Item) */
export interface InvoiceItem {
  id: string
  name: string // 품목명
  quantity: number // 수량
  unitPrice: number // 단가 (원)
  amount: number // 금액 = 수량 x 단가
}

/** 발행자 정보 */
export interface Issuer {
  name: string
  email: string
  phone?: string
}

/** 견적서 상태 */
export type InvoiceStatus = '유효' | '만료' | '검토중'

/** 견적서 전체 */
export interface Invoice {
  id: string // Notion 페이지 ID
  projectName: string // 프로젝트명
  clientName: string // 고객사명
  issuedAt: string // 발행일 (ISO 8601)
  expiresAt: string // 만료일 (ISO 8601)
  status: InvoiceStatus
  items: InvoiceItem[]
  subtotal: number // 소계
  tax: number // 세금 (소계 x 0.1)
  total: number // 합계
  memo?: string // 메모
  issuer: Issuer
}
```

### Zod Schema

```typescript
// src/lib/schemas/invoice.schema.ts
import { z } from 'zod'

export const invoiceItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1, '품목명은 필수입니다'),
  quantity: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
  amount: z.number().nonnegative(),
})

export const issuerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
})

export const invoiceStatusSchema = z.enum(['유효', '만료', '검토중'])

export const invoiceSchema = z.object({
  id: z.string().min(1),
  projectName: z.string().min(1),
  clientName: z.string().min(1),
  issuedAt: z.string().datetime({ offset: true }),
  expiresAt: z.string().datetime({ offset: true }),
  status: invoiceStatusSchema,
  items: z.array(invoiceItemSchema).min(1),
  subtotal: z.number().nonnegative(),
  tax: z.number().nonnegative(),
  total: z.number().nonnegative(),
  memo: z.string().optional(),
  issuer: issuerSchema,
})

export type InvoiceSchema = z.infer<typeof invoiceSchema>
```

---

## 6. API / 서버 액션 설계

### Server Action: `getInvoice`

```typescript
// src/lib/actions/invoice.action.ts
'use server'

import type { Invoice } from '@/types/invoice'

/**
 * Notion 페이지 ID로 견적서 데이터를 조회합니다.
 * @param id Notion 페이지 ID
 * @returns 파싱된 Invoice 객체
 * @throws 존재하지 않으면 notFound(), API 오류는 throw
 */
export async function getInvoice(id: string): Promise<Invoice> { ... }
```

### Notion 클라이언트 모듈

```typescript
// src/lib/notion/client.ts  — Notion SDK 초기화
// src/lib/notion/parser.ts  — Notion 응답 → Invoice 변환 로직
```

### 라우트 구조

| 경로                   | 파일                         | 설명              |
| ---------------------- | ---------------------------- | ----------------- |
| `/invoice/[id]`        | `app/invoice/[id]/page.tsx`  | 견적서 뷰어 (RSC) |
| `/invoice/[id]` (오류) | `app/invoice/[id]/error.tsx` | API 오류 폴백     |
| 없는 경로              | `app/not-found.tsx`          | 전역 404 페이지   |

---

## 7. 파일 구조

```
src/
├── app/
│   ├── invoice/
│   │   └── [id]/
│   │       ├── page.tsx            <- 견적서 뷰어 RSC
│   │       ├── error.tsx           <- 에러 폴백
│   │       └── loading.tsx         <- 스켈레톤 UI
│   └── not-found.tsx               <- 전역 404
│
├── components/
│   └── invoice/
│       ├── invoice-header.tsx      <- 발행자 + 상태 Badge
│       ├── invoice-meta.tsx        <- 고객사명 / 날짜
│       ├── invoice-table.tsx       <- 항목 테이블
│       ├── invoice-summary.tsx     <- 소계 / 세금 / 합계
│       ├── invoice-memo.tsx        <- 메모
│       ├── invoice-expired.tsx     <- 만료 안내
│       └── pdf-download-button.tsx <- PDF 버튼 (Client Component)
│
├── lib/
│   ├── actions/
│   │   └── invoice.action.ts       <- getInvoice Server Action
│   ├── notion/
│   │   ├── client.ts               <- Notion SDK 초기화
│   │   └── parser.ts               <- Notion 응답 → Invoice 변환
│   └── schemas/
│       └── invoice.schema.ts       <- Zod 스키마
│
└── types/
    └── invoice.ts                  <- TypeScript 인터페이스
```

---

## 8. 환경변수 목록

```bash
# .env.local (절대 커밋 금지)

# Notion Integration API 시크릿 키
NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# 견적서 항목이 담긴 Notion 데이터베이스 ID
NOTION_INVOICE_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# 견적 항목(Line Item) 데이터베이스 ID
NOTION_ITEM_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> **주의**: 모든 Notion 관련 환경변수는 `NEXT_PUBLIC_` 접두사 없이 선언 — 서버 전용 보장

---

## 9. 완료 기준 (Definition of Done)

### 기능

- [ ] `/invoice/[id]` 접속 시 Notion 데이터가 올바르게 렌더링된다
- [ ] 유효 / 검토중 상태에서 견적서 전체 내용이 표시된다
- [ ] 만료 상태에서 금액 데이터가 숨겨지고 안내 메시지가 표시된다
- [ ] 존재하지 않는 ID 접속 시 404 페이지로 이동한다
- [ ] "PDF 다운로드" 버튼 클릭 시 브라우저 인쇄 다이얼로그가 열린다
- [ ] 인쇄 미리보기에서 헤더 / 버튼 / 내비게이션이 숨겨진다
- [ ] 모바일(375px) ~ 데스크톱(1280px) 에서 레이아웃이 깨지지 않는다

### 기술

- [ ] `any` 타입 사용 없음 (`tsc --noEmit` 통과)
- [ ] ESLint 오류 0개 (`npm run lint` 통과)
- [ ] `npm run build` 성공 (빌드 오류 0개)
- [ ] Notion API 키가 브라우저 네트워크 탭에 노출되지 않는다
- [ ] 모든 Notion 응답이 Zod 스키마로 검증된다

### 코드 품질

- [ ] 컴포넌트 파일 1개당 200줄 이하
- [ ] `console.log` 문 없음
- [ ] 하드코딩된 값 없음 (환경변수 또는 상수 파일 사용)

---

## 10. 제외 범위 (MVP 이후 고려)

| 기능                    | 이유                                           |
| ----------------------- | ---------------------------------------------- |
| 견적서 수락 / 거절 버튼 | 워크플로우 복잡도 증가, Phase 2                |
| 이메일 발송 자동화      | 외부 메일 서비스 연동 필요, Phase 2            |
| 서명(전자서명) 기능     | 법적 요구사항 검토 필요, Phase 3               |
| 다국어(i18n) 지원       | 국내 MVP 우선, Phase 2                         |
| 견적서 작성 웹 UI       | 노션을 CMS로 활용하는 것이 MVP 핵심 전제       |
| 사용자 인증 / 대시보드  | 링크 공유 모델이 MVP 핵심 전제                 |
| 커스텀 PDF 서버 렌더링  | Puppeteer / WeasyPrint 등 인프라 필요, Phase 2 |
