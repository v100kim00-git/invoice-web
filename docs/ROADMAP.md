# Invoice Web Viewer 개발 로드맵

Notion 데이터베이스 기반 견적서를 링크 하나로 공유하고 PDF로 저장할 수 있는 웹 뷰어 MVP

## 개요

Invoice Web Viewer는 프리랜서/1인 개발자를 위한 견적서 공유 솔루션으로 다음 기능을 제공합니다:

- **Notion API 데이터 조회**: Notion DB에 입력된 견적서를 서버에서 조회하여 웹으로 렌더링
- **견적서 웹 렌더링**: 발행자 정보, 항목 테이블, 합계를 A4 비율 레이아웃으로 표시
- **상태 기반 접근 제어**: 유효/검토중/만료 상태에 따라 견적서 노출 범위 제어
- **PDF 다운로드**: window.print() 기반 브라우저 인쇄 다이얼로그로 PDF 저장

## 개발 워크플로우

1. **작업 계획**
   - 기존 코드베이스를 학습하고 현재 상태를 파악
   - 새로운 작업을 포함하도록 `ROADMAP.md` 업데이트
   - 우선순위 작업은 마지막 완료된 작업 다음에 삽입
2. **작업 생성**
   - `/tasks` 디렉토리에 새 작업 파일 생성
   - 명명 형식: `XXX-description.md` (예: `001-setup.md`)
   - 고수준 명세서, 관련 파일, 수락 기준, 구현 단계 포함
   - API/비즈니스 로직 작업 시 "## 테스트 체크리스트 (Playwright MCP)" 섹션 필수 포함 — Given-When-Then 형식으로 정상/에러/엣지케이스 3종 시나리오 작성
3. **작업 구현**
   - 작업 파일의 명세서를 따름
   - 기능과 기능성 구현
   - **구현→테스트 사이클 반드시 준수**:
     1. 단계별 구현 완료
     2. Playwright MCP로 해당 단계의 테스트 체크리스트 실행
     3. 정상/에러/엣지케이스 시나리오 모두 검증
     4. `browser_console_messages`로 JS 에러 부재 확인
     5. 테스트 통과 확인 후에만 다음 단계 진행
     6. **테스트 실패 시 즉시 원인 분석 후 재구현 — 다음 단계 진행 불가**
   - 각 단계 후 작업 파일 내 단계 진행 상황 업데이트
   - 각 단계 완료 후 중단하고 추가 지시를 기다림
4. **로드맵 업데이트**
   - 로드맵에서 완료된 작업을 ✅로 표시

---

## 개발 단계

### Phase 1: 프로젝트 초기 설정 (골격 구축) ✅

> **왜 이 순서인가?** 건물의 기초 공사와 같다. 라우팅, 타입, 스키마가 없으면 이후 모든 코드가 방향을 잃는다. 전체 구조를 먼저 세워야 팀원(또는 미래의 나)이 어디에 무엇을 넣을지 명확히 알 수 있다.

| 항목          | 내용                                                            |
| ------------- | --------------------------------------------------------------- |
| **예상 소요** | 1일                                                             |
| **완료 기준** | 모든 라우트 접근 가능, 타입/스키마 정의 완료, 에러/로딩 UI 동작 |

- **Task 001: 프로젝트 구조 및 라우팅 설정** ✅ - 완료
  - ✅ Next.js App Router 기반 전체 라우트 구조 생성 (`/`, `/invoice/[id]`, `/not-found`)
  - ✅ 루트 레이아웃 설정 (한국어 lang, Geist 폰트, 메타데이터)
  - ✅ 모든 주요 페이지의 빈 골격 파일 생성 (page.tsx, error.tsx, loading.tsx, not-found.tsx)

- **Task 002: 타입 정의 및 스키마 설계** ✅ - 완료
  - ✅ TypeScript 인터페이스 정의 (`src/types/invoice.ts` — Invoice, InvoiceItem, Issuer, InvoiceStatus)
  - ✅ Zod 스키마 정의 (`src/lib/schemas/invoice.schema.ts` — invoiceSchema, invoiceItemSchema, issuerSchema)
  - ✅ 환경변수 Zod 검증 유틸리티 (`src/lib/env.ts` — NOTION_API_KEY, DB ID 검증)

- **Task 003: 에러/로딩 페이지 기본 UI** ✅ - 완료
  - ✅ 404 페이지 UI (`src/app/not-found.tsx` — 안내 메시지, 관리자 링크 요청 안내)
  - ✅ 에러 페이지 UI (`src/app/invoice/[id]/error.tsx` — 재시도 버튼 포함)
  - ✅ 스켈레톤 로딩 UI (`src/app/invoice/[id]/loading.tsx` — A4 레이아웃 기준 스켈레톤)
  - ✅ shadcn/ui 기본 컴포넌트 설치 (Badge, Button, Separator, Skeleton)

---

### Phase 2: 공통 모듈 / 컴포넌트 개발

> **왜 이 순서인가?** 레고 블록을 먼저 만들고 조립하는 원리와 같다. 개별 컴포넌트를 더미 데이터로 독립 개발하면 API 연동 없이도 UI를 완성하고 검증할 수 있다. API와 UI를 동시에 개발하면 버그 원인을 찾기 어렵다.

| 항목          | 내용                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------- |
| **예상 소요** | 2~3일                                                                                                   |
| **완료 기준** | 더미 데이터로 견적서 전체 UI가 렌더링되고, 상태별 조건부 표시가 동작하며, PDF 인쇄 레이아웃이 정상 출력 |

- **Task 004: 견적서 컴포넌트 라이브러리 구현** — 우선순위
  - `src/components/invoice/` 디렉토리에 6개 컴포넌트 생성
  - `invoice-header.tsx`: 발행자 정보 (이름, 이메일, 연락처) + 상태 Badge (유효=Green, 검토중=Yellow, 만료=Red) (F002, F003)
  - `invoice-meta.tsx`: 고객사명, 프로젝트명, 발행일/만료일 표시 (F002)
  - `invoice-table.tsx`: 품목명/수량/단가/금액 테이블 렌더링 (F002)
  - `invoice-summary.tsx`: 소계/세금(10%)/합계 우측 정렬 표시 (F002)
  - `invoice-memo.tsx`: 메모 섹션 조건부 렌더링 (F002)
  - `invoice-expired.tsx`: 만료 상태 안내 메시지 컴포넌트 (F003)

- **Task 005: 견적서 뷰어 페이지 UI 조립** — 우선순위
  - `src/app/invoice/[id]/page.tsx`에 더미 데이터로 전체 견적서 UI 조립
  - A4 비율 레이아웃 컨테이너 구현 (max-width: 210mm 기준)
  - 상태별 조건부 렌더링 검증 (유효/검토중 → 전체 표시, 만료 → invoice-expired 표시)
  - 반응형 디자인 적용 (모바일 375px ~ 데스크톱 1280px)
  - 금액 포맷팅 유틸리티 구현 (천 단위 콤마, 원 단위)

- **Task 006: PDF 다운로드 버튼 및 인쇄 스타일** — 우선순위
  - `src/components/invoice/pdf-download-button.tsx`: Client Component로 window.print() 실행 (F004)
  - 만료 상태일 때 PDF 버튼 비활성화 처리
  - `src/app/globals.css`에 `@media print` 규칙 추가 (F004)
  - 인쇄 시 헤더 바/PDF 버튼 숨김, A4 인쇄 레이아웃 적용
  - 인쇄 미리보기 검증 (불필요한 요소 제거, 페이지 여백 설정)

---

### Phase 3: 핵심 기능 개발 (Notion API 연동)

> **왜 이 순서인가?** Phase 2에서 UI가 완성되었으므로, 이제 "파이프 연결"만 하면 된다. 더미 데이터를 실제 API 호출로 교체하는 것이다. UI가 이미 동작하기 때문에 API 연동 시 발생하는 문제가 순수하게 데이터 영역 문제임을 바로 알 수 있다.

| 항목          | 내용                                                                                                  |
| ------------- | ----------------------------------------------------------------------------------------------------- |
| **예상 소요** | 3~4일                                                                                                 |
| **완료 기준** | 실제 Notion 데이터로 견적서가 렌더링되고, Zod 검증 통과, 에러 케이스(404/타임아웃/API 오류) 모두 처리 |

- **Task 007: Notion SDK 클라이언트 구현** — 우선순위
  - `src/lib/notion/client.ts`: @notionhq/client SDK 초기화 (getEnv()로 API 키 주입) (F001)
  - Notion 페이지 조회 함수 구현 (pages.retrieve + Relation 항목 조회)
  - API 타임아웃 설정 (10초) 및 에러 핸들링 (F005)
  - 존재하지 않는 페이지 ID 처리 (notFound() 호출)
  - Playwright MCP 테스트: `browser_navigate`로 /invoice/[id] 접속 → `browser_network_requests`로 Notion API 호출 확인 → `browser_snapshot`으로 렌더링 검증
  - 에러 케이스 Playwright 테스트: 잘못된 ID → 404 페이지 표시, 타임아웃 → error.tsx 폴백 검증

- **Task 008: Notion 응답 파서 구현** — 우선순위
  - `src/lib/notion/parser.ts`: Notion API 응답을 Invoice 타입으로 변환 (F001, F006)
  - Notion 프로퍼티 타입별 값 추출 로직 (Title, Rich Text, Date, Select, Number, Email, Phone, Formula)
  - Relation 기반 항목(Line Item) DB 조회 및 InvoiceItem[] 변환
  - 소계/세금(10%)/합계 계산 로직
  - Zod 스키마(invoiceSchema)로 파싱 결과 검증 (F006)
  - 파싱 실패 시 명확한 에러 메시지와 함께 예외 throw
  - Playwright MCP 테스트: 정상 Notion 데이터 파싱 결과 렌더링 검증, 잘못된 프로퍼티 타입 입력 시 에러 페이지 표시 검증

- **Task 009: 견적서 뷰어 페이지 API 연동**
  - `src/app/invoice/[id]/page.tsx`에서 더미 데이터를 Notion API 호출로 교체
  - RSC에서 Notion 클라이언트 호출 및 파서로 데이터 변환
  - 에러 케이스 처리: 404 (notFound()), API 오류 (error.tsx 폴백), 타임아웃 (F005)
  - Zod 검증 실패 시 에러 페이지로 폴백 (F006)
  - Playwright MCP E2E 테스트:
    - 유효 상태: `browser_navigate` → `browser_snapshot`으로 전체 견적서 렌더링 확인
    - 만료 상태: 금액/항목 비노출, invoice-expired 컴포넌트 표시 확인
    - 404: `browser_navigate` → `browser_snapshot`으로 404 안내 메시지 확인
    - `browser_console_messages`로 JS 에러 부재 확인

---

### Phase 4: 추가 기능 개발 (통합 테스트 및 UX 강화)

> **왜 이 순서인가?** 핵심 기능이 동작하는 상태에서 품질을 높이는 단계다. 기능이 불완전한 채로 UX를 다듬으면 기능 변경 시 다시 손봐야 한다. 통합 테스트도 전체 기능이 갖춰진 뒤에야 의미가 있다.

| 항목          | 내용                                                                        |
| ------------- | --------------------------------------------------------------------------- |
| **예상 소요** | 1~2일                                                                       |
| **완료 기준** | 통합 테스트 전 시나리오 통과, 에러 메시지 유형별 분기, 동적 메타데이터 동작 |

- **Task 010: 핵심 기능 통합 테스트**
  - Playwright MCP (`browser_navigate`, `browser_snapshot`, `browser_click`, `browser_network_requests`, `browser_console_messages`)로 아래 시나리오 전체 검증
  - **정상 시나리오**
    - Given: 유효한 Notion 페이지 ID, 상태 = 유효 / When: /invoice/[id] 접속 / Then: 견적서 전체 렌더링, PDF 버튼 활성화
    - Given: 유효한 Notion 페이지 ID, 상태 = 검토중 / When: /invoice/[id] 접속 / Then: 견적서 전체 렌더링, Badge = Yellow
    - Given: 유효한 Notion 페이지 ID, 상태 = 만료 / When: /invoice/[id] 접속 / Then: 금액/항목 비노출, 만료 안내 메시지, PDF 버튼 비활성화
  - **에러 시나리오**
    - Given: 존재하지 않는 페이지 ID / When: /invoice/[wrong-id] 접속 / Then: 404 페이지 표시
    - Given: Notion API 오류 발생 / When: /invoice/[id] 접속 / Then: error.tsx 표시, 재시도 버튼 클릭 시 페이지 새로고침
  - **엣지 케이스**
    - Given: 유효한 견적서 / When: PDF 버튼 클릭 / Then: `browser_console_messages`에서 print 호출 확인
    - Given: 어떤 페이지든 / When: 렌더링 완료 / Then: `browser_console_messages`에 JS 에러 없음

- **Task 011: 에러 처리 강화 및 UX 개선**
  - error.tsx 에러 유형별 메시지 분기 (네트워크 오류, 타임아웃, 서버 오류) (F005)
  - 메타데이터 동적 생성 (generateMetadata — 프로젝트명/고객사명 기반 title)
  - console.log 제거 및 코드 품질 최종 점검
  - 컴포넌트 파일 200줄 이하 준수 확인
  - 하드코딩된 값 제거 (상수 파일 분리)

---

### Phase 5: 최적화 및 배포

> **왜 이 순서인가?** 모든 기능이 완성되고 테스트까지 통과한 뒤에 배포해야 한다. 미완성 기능을 배포하면 사용자 경험이 나쁘고, 성능 최적화도 전체 코드가 확정된 뒤에 해야 효과적이다.

| 항목          | 내용                                                                            |
| ------------- | ------------------------------------------------------------------------------- |
| **예상 소요** | 1일                                                                             |
| **완료 기준** | `npm run build` 성공, Vercel 배포 완료, 실제 Notion 데이터 동작 확인, LCP < 2초 |

- **Task 012: 빌드 검증 및 Vercel 배포**
  - `npm run check-all` 통과 확인 (typecheck + lint + format)
  - `npm run build` 성공 확인 (빌드 오류 0개, any 타입 0개)
  - Vercel 프로젝트 생성 및 환경변수 설정 (NOTION_API_KEY, DB IDs)
  - 프로덕션 배포 및 실제 Notion 데이터로 동작 검증
  - Notion API 키가 브라우저 네트워크 탭에 노출되지 않는지 확인
  - LCP < 2초 성능 목표 확인

---

## 기능 ID ↔ Task 매핑

| 기능 ID | 기능명                 | Task               |
| ------- | ---------------------- | ------------------ |
| F001    | Notion API 데이터 조회 | Task 007, 008, 009 |
| F002    | 견적서 웹 렌더링       | Task 004, 005      |
| F003    | 견적서 상태 제어       | Task 004, 005      |
| F004    | PDF 다운로드           | Task 006           |
| F005    | 에러 처리              | Task 003, 007, 011 |
| F006    | Zod 스키마 검증        | Task 002, 008      |
| F007    | 스켈레톤 로딩 UI       | Task 003           |
