import { formatDate } from '@/lib/utils'

interface InvoiceMetaProps {
  clientName: string
  projectName: string
  issuedAt: string
  expiresAt: string
}

export function InvoiceMeta({
  clientName,
  projectName,
  issuedAt,
  expiresAt,
}: InvoiceMetaProps) {
  return (
    <div className="space-y-2">
      {/* 고객사명 및 프로젝트명 */}
      <div>
        <p className="text-muted-foreground text-sm">수신</p>
        <p className="text-xl font-bold">{clientName}</p>
      </div>
      <p className="text-lg font-medium">{projectName}</p>

      {/* 발행일 / 만료일 */}
      <div className="flex gap-8 pt-1">
        <div>
          <p className="text-muted-foreground text-xs">발행일</p>
          <p className="text-sm font-medium">{formatDate(issuedAt)}</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">만료일</p>
          <p className="text-sm font-medium">{formatDate(expiresAt)}</p>
        </div>
      </div>
    </div>
  )
}
