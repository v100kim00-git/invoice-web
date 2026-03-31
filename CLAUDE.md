# Claude Code 개발 지침

**invoice-web**은 Notion 기반 견적서 웹 뷰어 MVP입니다.

## Project Context

- PRD 문서: @docs/PRD.md
- 개발 로드맵: @docs/ROADMAP.md

## 핵심 기술 스택

- **Framework**: Next.js 15.5.3 (App Router + Turbopack)
- **Runtime**: React 19.1.0 + TypeScript 5
- **Styling**: TailwindCSS v4 + shadcn/ui (new-york style)
- **Data**: Notion SDK (@notionhq/client) + Zod 스키마 검증
- **PDF**: window.print() + @media print CSS
- **Development**: ESLint + Prettier + Husky + lint-staged

## 프로젝트 구조

- `src/app/invoice/[id]/` — 견적서 뷰어 (RSC)
- `src/components/invoice/` — 견적서 UI 컴포넌트
- `src/lib/notion/` — Notion SDK 클라이언트 및 파서
- `src/lib/schemas/` — Zod 스키마
- `src/types/` — TypeScript 인터페이스

## 개발 가이드

- **PRD**: `docs/PRD.md`
- 인증 없음 — 모든 페이지 공개 접근
- Notion API 키는 서버 전용 (NEXT*PUBLIC* 접두사 금지)
- `any` 타입 사용 금지
- 컴포넌트 파일 200줄 이하

## 자주 사용하는 명령어

```bash
npm run dev         # 개발 서버 (Turbopack)
npm run build       # 프로덕션 빌드
npm run check-all   # typecheck + lint + format 통합 검사
```
