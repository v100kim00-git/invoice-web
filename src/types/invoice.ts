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
