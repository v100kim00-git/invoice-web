# Invoice Web Viewer — PRD

> **버전**: 1.0.0 | **작성일**: 2026-03-28 | **작성자**: 1인 개발자(관리자) | **상태**: 확정

---

## 1. 프로젝트 핵심

### 1-1. 목적

Notion 데이터베이스에 입력된 견적서를 클라이언트(고객)가 **로그인 없이 웹 링크 하나**로 확인하고 PDF로 저장할 수 있는 최소 기능 제품(MVP)을 구축한다.

> **비유**: 구글 문서의 "링크로 공유"와 동일한 UX — 링크를 받은 사람은 계정 없이 바로 내용을 확인한다.
> 별도 데이터베이스나 관리자 웹 UI는 불필요하며, Notion이 CMS 역할을 전담한다.

### 1-2. 타겟 사용자

| 역할                  | 설명                                                                                    | 주요 행동                                       |
| --------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------- |
| **관리자 (나)**       | Notion에서 견적서 데이터를 입력하고 클라이언트에게 URL을 공유하는 1인 개발자 · 프리랜서 | Notion DB 입력 → URL 복사 → 클라이언트에게 공유 |
| **클라이언트 (고객)** | 링크를 받아 견적 내용을 확인하고 PDF를 저장하는 고객사 담당자                           | URL 접속 → 견적서 열람 → PDF 다운로드           |

### 1-3. 성공 지표 (MVP 기준)

| 지표                        | 목표값                         |
| --------------------------- | ------------------------------ |
| 견적서 페이지 첫 로드 LCP   | < 2초                          |
| PDF 출력 성공률             | > 95%                          |
| TypeScript / ESLint 오류    | 0개                            |
| Notion API 에러 핸들링 커버 | 404 / 만료 / 네트워크 오류 3종 |

---

## 2. 사용자 여정

### 2-1. 관리자 여정

```
1. Notion 견적서 DB 진입
   ↓
2. 새 페이지 생성: 프로젝트명, 고객사명, 발행일, 만료일, 상태, 항목, 발행자 정보 입력
   ↓
3. 생성된 Notion 페이지 ID 확인 (URL에서 32자리 UUID 추출)
   ↓
4. 웹 URL 조합: https://[도메인]/invoice/[notionPageId]
   ↓
5. 클라이언트에게 URL 공유 (이메일, 메신저 등)
   ↓
6. (선택) Notion에서 견적서 상태 변경: 유효 → 검토중 → 만료
```

### 2-2. 클라이언트 여정

```
1. 관리자로부터 웹 URL 수신
   ↓
2. 브라우저에서 URL 접속 (/invoice/[id])
   ↓ Notion API 데이터 조회
   ├── 존재하지 않는 ID → [404 페이지] → 종료
   ├── API 오류 / 타임아웃 → [에러 페이지] → 재시도 or 종료
   └── 조회 성공 → 견적서 상태 확인
         ├── 만료 상태 → 만료 안내 메시지 표시 (금액 비노출) → 종료
         └── 유효 or 검토중 → 견적서 전체 내용 렌더링
               ↓
3. 견적서 내용 열람 (발행자 정보, 품목 테이블, 합계 확인)
   ↓
4. "PDF 다운로드" 버튼 클릭
   ↓ window.print() 실행
5. 브라우저 인쇄 다이얼로그 → PDF로 저장 → 종료
```

---

## 3. 기능 명세

### 3-1. MVP 핵심 기능

| ID       | 기능명                 | 설명                                                                           | 관련 페이지 |
| -------- | ---------------------- | ------------------------------------------------------------------------------ | ----------- |
| **F001** | Notion API 데이터 조회 | Notion 페이지 ID로 견적서 데이터를 서버에서 조회하고 Invoice 타입으로 파싱     | 견적서 뷰어 |
| **F002** | 견적서 웹 렌더링       | 발행자 정보, 고객사명, 항목 테이블, 소계/세금/합계를 A4 비율 레이아웃으로 표시 | 견적서 뷰어 |
| **F003** | 견적서 상태 제어       | 유효·검토중은 전체 표시, 만료는 금액 데이터 비노출 + 안내 메시지               | 견적서 뷰어 |
| **F004** | PDF 다운로드           | `window.print()` + `@media print` CSS로 브라우저 인쇄 다이얼로그 실행          | 견적서 뷰어 |

### 3-2. MVP 필수 지원 기능

| ID       | 기능명           | 설명                                                          | 관련 페이지             |
| -------- | ---------------- | ------------------------------------------------------------- | ----------------------- |
| **F005** | 에러 처리        | 없는 ID → 404, API 오류 → 에러 페이지, 타임아웃(10초) → 안내  | 404 페이지, 에러 페이지 |
| **F006** | Zod 스키마 검증  | Notion API 응답을 Zod로 파싱·검증하여 런타임 타입 안전성 보장 | 견적서 뷰어             |
| **F007** | 스켈레톤 로딩 UI | 데이터 조회 중 스켈레톤 화면 표시로 사용자 대기 경험 개선     | 견적서 뷰어             |

### 3-3. MVP 제외 기능 (이후 단계 고려)

| 기능                           | 제외 이유                       | 검토 시점 |
| ------------------------------ | ------------------------------- | --------- |
| 견적서 수락 / 거절 버튼        | 워크플로우 복잡도 증가          | Phase 2   |
| 이메일 발송 자동화             | 외부 메일 서비스 연동 필요      | Phase 2   |
| 전자서명 기능                  | 법적 요구사항 검토 필요         | Phase 3   |
| 견적서 작성 웹 UI              | Notion CMS 활용이 MVP 핵심 전제 | Phase 2   |
| 사용자 인증 / 어드민 대시보드  | 링크 공유 모델이 MVP 핵심 전제  | Phase 2   |
| 다국어(i18n) 지원              | 국내 MVP 우선                   | Phase 2   |
| Puppeteer 기반 서버 사이드 PDF | 인프라 비용 및 복잡도           | Phase 2   |

---

## 4. 메뉴 구조

```
Invoice Web Viewer

공개 접근 (인증 불필요, URL이 접근 권한)
├── / (랜딩 페이지)
│   └── 서비스 소개 및 안내
│
├── /invoice/[id] (견적서 뷰어)
│   └── 기능: F001, F002, F003, F004, F006, F007
│
├── /not-found (404 페이지)
│   └── 기능: F005 (존재하지 않는 ID 처리)
│
└── /invoice/[id]/error (에러 페이지)
    └── 기능: F005 (API 오류 처리)
```

> **내비게이션 없음**: 모든 진입은 `/invoice/[id]` URL 직접 접근으로만 이루어진다.
> 헤더 메뉴·사이드바·로그인 기능은 MVP 범위 외이다.

---

## 5. 페이지별 상세 기능

### 5-1. 견적서 뷰어 페이지 `/invoice/[id]`

> **구현 기능**: F001, F002, F003, F004, F006, F007 | **인증**: 불필요 (공개 접근)

| 항목            | 내용                                                                         |
| --------------- | ---------------------------------------------------------------------------- |
| **역할**        | Notion DB의 견적서 데이터를 클라이언트가 확인하고 PDF로 저장하는 핵심 페이지 |
| **진입 경로**   | 관리자가 공유한 URL 직접 접속                                                |
| **렌더링 방식** | React Server Component (RSC) — Notion API 키 서버 전용                       |

**레이아웃 구성**:

```
┌──────────────────────────────────────────────┐
│  [화면 전용, print 숨김]                       │
│  헤더 바: 서비스명 + "PDF 다운로드" 버튼        │
├──────────────────────────────────────────────┤
│  견적서 본문 (A4 비율 컨테이너, 210mm 기준)    │
│  ┌────────────────────────────────────────┐  │
│  │ 발행자 정보 (좌)       상태 Badge (우)  │  │
│  │ ─────────────────────────────────────  │  │
│  │ 고객사명 / 프로젝트명                   │  │
│  │ 발행일: YYYY.MM.DD  만료일: YYYY.MM.DD │  │
│  │ ─────────────────────────────────────  │  │
│  │ 품목명 | 수량 | 단가 | 금액             │  │
│  │ ...항목 반복...                         │  │
│  │ ─────────────────────────────────────  │  │
│  │           소계:           XXX,XXX원    │  │
│  │           세금(10%):      XXX,XXX원    │  │
│  │           합계:           XXX,XXX원    │  │
│  │ ─────────────────────────────────────  │  │
│  │ 메모: (있을 경우)                       │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

**견적서 상태 Badge 동작**:

| 상태   | Badge 색상 | 렌더링 동작                                                    |
| ------ | ---------- | -------------------------------------------------------------- |
| 유효   | Green      | 전체 내용 표시, PDF 다운로드 가능                              |
| 검토중 | Yellow     | 전체 내용 표시, PDF 다운로드 가능                              |
| 만료   | Red        | 안내 메시지만 표시, 금액·항목 데이터 비노출, PDF 버튼 비활성화 |

**주요 기능 상세**:

- Notion 페이지 ID로 Notion API 호출 및 Invoice 데이터 파싱 (F001)
- Zod 스키마로 API 응답 검증, 파싱 실패 시 에러 핸들링 (F006)
- 발행자 정보, 고객사명, 프로젝트명, 발행일/만료일 렌더링 (F002)
- 항목 테이블(품목명·수량·단가·금액) 및 소계/세금(10%)/합계 렌더링 (F002)
- 상태 Badge 표시 및 만료 상태 조건부 렌더링 (F003)
- "PDF 다운로드" 버튼 클릭 시 `window.print()` 실행 (F004)
- `@media print` CSS로 헤더 버튼·내비게이션 숨김, A4 인쇄 레이아웃 적용 (F004)
- 데이터 로딩 중 스켈레톤 UI 표시 (F007)

---

### 5-2. 404 페이지

> **구현 기능**: F005 | **인증**: 불필요

| 항목            | 내용                                                                                                                  |
| --------------- | --------------------------------------------------------------------------------------------------------------------- |
| **역할**        | 존재하지 않는 견적서 ID 접근 시 사용자 안내                                                                           |
| **진입 경로**   | Notion API에서 해당 페이지 ID를 찾지 못할 때 `notFound()` 자동 호출                                                   |
| **사용자 행동** | 잘못된 링크임을 인지하고 페이지 닫기                                                                                  |
| **주요 기능**   | · "견적서를 찾을 수 없습니다" 안내 메시지 (F005)<br>· 잘못된 URL 설명 부가 안내<br>· 관리자에게 올바른 링크 요청 안내 |

---

### 5-3. 에러 페이지

> **구현 기능**: F005 | **인증**: 불필요

| 항목            | 내용                                                                                                                                         |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **역할**        | Notion API 오류 또는 네트워크 타임아웃 발생 시 사용자 안내                                                                                   |
| **진입 경로**   | Next.js `error.tsx` 폴백 — Notion API 호출 실패 시 자동 표시                                                                                 |
| **사용자 행동** | 일시적 오류 인지 후 재시도 또는 페이지 닫기                                                                                                  |
| **주요 기능**   | · "일시적인 오류가 발생했습니다" 안내 메시지 (F005)<br>· 재시도 버튼 제공 (페이지 새로고침)<br>· 타임아웃(10초 초과) 포함 모든 API 오류 처리 |

---

## 6. 데이터 모델

### 6-1. Notion DB 스키마

#### 견적서 데이터베이스 (Invoice DB)

| 필드명         | Notion 타입 | 필수 | 설명                                       |
| -------------- | ----------- | :--: | ------------------------------------------ |
| 프로젝트명     | Title       |  O   | 견적서 제목 (Notion 페이지 제목)           |
| 고객사명       | Rich Text   |  O   | 견적서 수신 고객사                         |
| 발행일         | Date        |  O   | 견적서 발행 날짜                           |
| 만료일         | Date        |  O   | 견적서 유효 기간 종료일                    |
| 상태           | Select      |  O   | `유효` / `만료` / `검토중` (3개 옵션 고정) |
| 항목           | Relation    |  O   | 항목 DB (Line Item DB) 참조                |
| 메모           | Rich Text   |  -   | 클라이언트 안내 사항                       |
| 발행자\_이름   | Rich Text   |  O   | 발행자 성명                                |
| 발행자\_이메일 | Email       |  O   | 발행자 이메일                              |
| 발행자\_연락처 | Phone       |  -   | 발행자 전화번호                            |

#### 항목 데이터베이스 (Line Item DB)

| 필드명 | Notion 타입             | 설명               |
| ------ | ----------------------- | ------------------ |
| 품목명 | Title                   | 서비스 또는 제품명 |
| 수량   | Number                  | 개수               |
| 단가   | Number                  | 단위 금액 (원)     |
| 금액   | Formula (`수량 * 단가`) | 자동 계산          |

### 6-2. TypeScript 인터페이스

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
  id: string // Notion 페이지 ID (URL 식별자)
  projectName: string // 프로젝트명
  clientName: string // 고객사명
  issuedAt: string // 발행일 (ISO 8601)
  expiresAt: string // 만료일 (ISO 8601)
  status: InvoiceStatus
  items: InvoiceItem[]
  subtotal: number // 소계
  tax: number // 세금 (소계 x 0.1)
  total: number // 합계
  memo?: string // 추가 안내 사항
  issuer: Issuer
}
```

### 6-3. Zod 스키마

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

## 7. 기술 스택

### 프론트엔드 프레임워크

| 기술           | 버전   | 역할                                                      |
| -------------- | ------ | --------------------------------------------------------- |
| **Next.js**    | 15.5.3 | App Router + Turbopack, RSC로 서버 사이드 Notion API 호출 |
| **React**      | 19.1.0 | UI 라이브러리                                             |
| **TypeScript** | 5.x    | 타입 안전성 보장, `any` 타입 사용 금지                    |

### 스타일링 & UI

| 기술             | 버전              | 역할                                  |
| ---------------- | ----------------- | ------------------------------------- |
| **TailwindCSS**  | v4                | A4 비율 레이아웃, `@media print` 처리 |
| **shadcn/ui**    | latest (new-york) | Badge, Button, Skeleton 등 컴포넌트   |
| **Lucide React** | 0.543.0           | 아이콘                                |

### 데이터 & 폼

| 기술                 | 버전   | 역할                                        |
| -------------------- | ------ | ------------------------------------------- |
| **Zod**              | 4.x    | Notion API 응답 스키마 검증                 |
| **@notionhq/client** | latest | Notion Integration API 공식 SDK (서버 전용) |

### PDF 생성

| 기술                                  | 방식              | 근거                                   |
| ------------------------------------- | ----------------- | -------------------------------------- |
| **window.print() + @media print CSS** | 클라이언트 사이드 | 별도 서버 인프라 불필요, 브라우저 내장 |

### 개발 도구

| 기술                    | 버전       | 역할              |
| ----------------------- | ---------- | ----------------- |
| **ESLint**              | 9.x        | 코드 품질         |
| **Prettier**            | 3.x        | 코드 포맷         |
| **Husky + lint-staged** | 9.x / 16.x | 커밋 전 자동 검사 |

### 배포

| 기술       | 역할                                  |
| ---------- | ------------------------------------- |
| **Vercel** | Next.js 15 최적화 배포, 환경변수 관리 |

---

## 8. 파일 구조

```
src/
├── app/
│   ├── invoice/
│   │   └── [id]/
│   │       ├── page.tsx          -- 견적서 뷰어 RSC (F001, F002, F003)
│   │       ├── error.tsx         -- 에러 페이지 폴백 (F005)
│   │       └── loading.tsx       -- 스켈레톤 UI (F007)
│   ├── not-found.tsx             -- 전역 404 페이지 (F005)
│   ├── layout.tsx                -- 루트 레이아웃
│   └── globals.css               -- 전역 스타일 + @media print 규칙
│
├── components/
│   └── invoice/
│       ├── invoice-header.tsx    -- 발행자 정보 + 상태 Badge (F002, F003)
│       ├── invoice-meta.tsx      -- 고객사명 / 프로젝트명 / 날짜 (F002)
│       ├── invoice-table.tsx     -- 항목 테이블 (F002)
│       ├── invoice-summary.tsx   -- 소계 / 세금 / 합계 (F002)
│       ├── invoice-memo.tsx      -- 메모 섹션 (F002)
│       ├── invoice-expired.tsx   -- 만료 안내 컴포넌트 (F003)
│       └── pdf-download-button.tsx -- PDF 버튼 (Client Component) (F004)
│
├── lib/
│   ├── notion/
│   │   ├── client.ts             -- Notion SDK 초기화 (환경변수 검증 포함)
│   │   └── parser.ts             -- Notion API 응답 → Invoice 변환 (F001, F006)
│   └── schemas/
│       └── invoice.schema.ts     -- Zod 스키마 정의 (F006)
│
└── types/
    └── invoice.ts                -- TypeScript 인터페이스
```

---

## 9. 환경변수

```bash
# .env.local (절대 커밋 금지)
# 모든 변수는 NEXT_PUBLIC_ 접두사 없이 선언 — 서버 전용 보장

# Notion Integration API 시크릿 키
NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# 견적서 데이터베이스 ID (Notion DB URL에서 추출)
NOTION_INVOICE_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# 견적 항목(Line Item) 데이터베이스 ID
NOTION_ITEM_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 10. 화면 흐름 (Mermaid)

```mermaid
flowchart TD
    A([관리자: Notion DB 입력]) --> B[Notion 페이지 생성]
    B --> C["URL 조합: /invoice/notionPageId"]
    C --> D([관리자: 클라이언트에게 URL 공유])

    D --> E([클라이언트: URL 접속])
    E --> F{Notion API 조회}

    F -->|존재하지 않는 ID| G[404 페이지]
    F -->|API 오류 / 타임아웃| H[에러 페이지]
    F -->|조회 성공| I{견적서 상태 확인}

    I -->|만료| J[만료 안내 메시지 / 금액 비노출]
    I -->|유효 or 검토중| K[견적서 전체 렌더링]

    K --> L{클라이언트 액션}
    L -->|PDF 다운로드 버튼 클릭| M[window.print 실행 / A4 인쇄 레이아웃]
    L -->|페이지 이탈| N([종료])
    M --> N
```

---

## 11. 완료 기준 (Definition of Done)

### 기능 완료 체크리스트

- [ ] `/invoice/[id]` 접속 시 Notion 데이터가 올바르게 렌더링된다 (F001, F002)
- [ ] 유효 / 검토중 상태에서 견적서 전체 내용이 표시된다 (F003)
- [ ] 만료 상태에서 금액 데이터가 숨겨지고 안내 메시지가 표시된다 (F003)
- [ ] 존재하지 않는 ID 접속 시 404 페이지로 이동한다 (F005)
- [ ] Notion API 오류 발생 시 에러 페이지가 표시된다 (F005)
- [ ] "PDF 다운로드" 버튼 클릭 시 브라우저 인쇄 다이얼로그가 열린다 (F004)
- [ ] 인쇄 미리보기에서 헤더 버튼·내비게이션이 숨겨진다 (F004)
- [ ] 데이터 로딩 중 스켈레톤 UI가 표시된다 (F007)
- [ ] 모바일(375px) ~ 데스크톱(1280px) 에서 레이아웃이 깨지지 않는다

### 기술 완료 체크리스트

- [ ] `any` 타입 사용 없음 (`tsc --noEmit` 통과)
- [ ] ESLint 오류 0개 (`npm run lint` 통과)
- [ ] `npm run build` 성공 (빌드 오류 0개)
- [ ] Notion API 키가 브라우저 네트워크 탭에 노출되지 않는다
- [ ] 모든 Notion API 응답이 Zod 스키마로 검증된다 (F006)
- [ ] 컴포넌트 파일 1개당 200줄 이하
- [ ] `console.log` 문 없음
- [ ] 하드코딩된 값 없음 (환경변수 또는 상수 파일 사용)

---

## 12. 정합성 검증 체크리스트

> 기능 ID와 페이지, 데이터 모델, 파일 구조가 모두 연결되어 있는지 확인한다.

### 기능 ID 커버리지

| 기능 ID | 기능명                 |         페이지 연결          |                               컴포넌트 연결                                |         데이터 연결          |                      환경변수 연결                      |
| ------- | ---------------------- | :--------------------------: | :------------------------------------------------------------------------: | :--------------------------: | :-----------------------------------------------------: |
| F001    | Notion API 데이터 조회 |       `/invoice/[id]`        |                          `parser.ts`, `client.ts`                          | Invoice, InvoiceItem, Issuer | NOTION_API_KEY, NOTION_INVOICE_DB_ID, NOTION_ITEM_DB_ID |
| F002    | 견적서 웹 렌더링       |       `/invoice/[id]`        | invoice-header, invoice-meta, invoice-table, invoice-summary, invoice-memo |      Invoice 전체 필드       |                            -                            |
| F003    | 견적서 상태 제어       |       `/invoice/[id]`        |                  invoice-header (Badge), invoice-expired                   |  InvoiceStatus, status 필드  |                            -                            |
| F004    | PDF 다운로드           |       `/invoice/[id]`        |                            pdf-download-button                             |              -               |                            -                            |
| F005    | 에러 처리              | `not-found.tsx`, `error.tsx` |                                     -                                      |              -               |                            -                            |
| F006    | Zod 스키마 검증        |       `/invoice/[id]`        |                      `invoice.schema.ts`, `parser.ts`                      |        invoiceSchema         |                            -                            |
| F007    | 스켈레톤 로딩 UI       |       `/invoice/[id]`        |                               `loading.tsx`                                |              -               |                            -                            |

### 데이터 필드 커버리지

| Notion DB 필드 | TypeScript 필드 | Zod 스키마                | 렌더링 컴포넌트 |
| -------------- | --------------- | ------------------------- | --------------- |
| 프로젝트명     | projectName     | invoiceSchema.projectName | invoice-meta    |
| 고객사명       | clientName      | invoiceSchema.clientName  | invoice-meta    |
| 발행일         | issuedAt        | invoiceSchema.issuedAt    | invoice-meta    |
| 만료일         | expiresAt       | invoiceSchema.expiresAt   | invoice-meta    |
| 상태           | status          | invoiceStatusSchema       | invoice-header  |
| 항목           | items[]         | invoiceItemSchema[]       | invoice-table   |
| 메모           | memo?           | invoiceSchema.memo        | invoice-memo    |
| 발행자\_이름   | issuer.name     | issuerSchema.name         | invoice-header  |
| 발행자\_이메일 | issuer.email    | issuerSchema.email        | invoice-header  |
| 발행자\_연락처 | issuer.phone?   | issuerSchema.phone        | invoice-header  |

### 누락 기능 검증

- [x] 모든 사용자 여정 단계에 대응하는 기능 ID 존재
- [x] 모든 기능 ID가 최소 1개의 페이지에 연결됨
- [x] 모든 기능 ID가 파일 구조에 매핑됨
- [x] Notion DB 모든 필드가 TypeScript 인터페이스에 반영됨
- [x] TypeScript 인터페이스가 Zod 스키마에 반영됨
- [x] 에러 케이스(404, API 오류, 타임아웃, 만료) 모두 처리됨
- [x] 환경변수가 누락 없이 명세됨
