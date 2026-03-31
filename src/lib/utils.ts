import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// 금액을 한국 원화 형식으로 포맷 (예: 1234567 → '1,234,567원')
export function formatCurrency(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`
}

// ISO 8601 날짜 문자열을 YYYY.MM.DD 형식으로 포맷
export function formatDate(iso: string): string {
  const date = new Date(iso)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}.${month}.${day}`
}
