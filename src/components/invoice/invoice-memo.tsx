interface InvoiceMemoProps {
  memo?: string
}

// memo가 있을 때만 렌더링
export function InvoiceMemo({ memo }: InvoiceMemoProps) {
  if (!memo) return null

  return (
    <div className="space-y-1">
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
        메모
      </p>
      <p className="text-sm whitespace-pre-wrap">{memo}</p>
    </div>
  )
}
