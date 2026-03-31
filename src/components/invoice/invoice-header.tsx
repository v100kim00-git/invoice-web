import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { InvoiceStatus, Issuer } from '@/types/invoice'

interface InvoiceHeaderProps {
  issuer: Issuer
  status: InvoiceStatus
}

// 상태별 Badge 스타일 매핑
const STATUS_BADGE_CLASS: Record<InvoiceStatus, string> = {
  유효: 'border-green-200 bg-green-100 text-green-800',
  검토중: 'border-yellow-200 bg-yellow-100 text-yellow-800',
  만료: '',
}

const STATUS_LABEL: Record<InvoiceStatus, string> = {
  유효: '유효',
  검토중: '검토중',
  만료: '만료',
}

export function InvoiceHeader({ issuer, status }: InvoiceHeaderProps) {
  return (
    <div className="flex items-start justify-between">
      {/* 발행자 정보 */}
      <div className="space-y-1">
        <p className="text-lg font-semibold">{issuer.name}</p>
        <p className="text-muted-foreground text-sm">{issuer.email}</p>
        {issuer.phone && (
          <p className="text-muted-foreground text-sm">{issuer.phone}</p>
        )}
      </div>

      {/* 상태 Badge */}
      <Badge
        variant={status === '만료' ? 'destructive' : 'outline'}
        className={cn(STATUS_BADGE_CLASS[status])}
      >
        {STATUS_LABEL[status]}
      </Badge>
    </div>
  )
}
