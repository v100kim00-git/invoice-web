import { formatCurrency } from '@/lib/utils'

interface InvoiceSummaryProps {
  subtotal: number
  tax: number
  total: number
}

export function InvoiceSummary({ subtotal, tax, total }: InvoiceSummaryProps) {
  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex w-48 justify-between text-sm">
        <span className="text-muted-foreground">소계</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      <div className="flex w-48 justify-between text-sm">
        <span className="text-muted-foreground">세금 (10%)</span>
        <span>{formatCurrency(tax)}</span>
      </div>
      <div className="flex w-48 justify-between border-t pt-1.5 text-base font-bold">
        <span>합계</span>
        <span>{formatCurrency(total)}</span>
      </div>
    </div>
  )
}
