import { formatCurrency } from '@/lib/utils'
import type { InvoiceItem } from '@/types/invoice'

interface InvoiceTableProps {
  items: InvoiceItem[]
}

export function InvoiceTable({ items }: InvoiceTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="py-2 text-left font-semibold">품목명</th>
            <th className="py-2 text-right font-semibold">수량</th>
            <th className="py-2 text-right font-semibold">단가</th>
            <th className="py-2 text-right font-semibold">금액</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id} className="border-b last:border-0">
              <td className="py-2.5">{item.name}</td>
              <td className="py-2.5 text-right">{item.quantity}</td>
              <td className="py-2.5 text-right">
                {formatCurrency(item.unitPrice)}
              </td>
              <td className="py-2.5 text-right font-medium">
                {formatCurrency(item.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
