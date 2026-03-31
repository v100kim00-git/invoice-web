'use client'

export default function InvoiceError({
  reset,
}: {
  error?: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="space-y-4 px-4 text-center">
        <h1 className="text-2xl font-bold">일시적인 오류가 발생했습니다</h1>
        <p className="text-muted-foreground">
          견적서를 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.
        </p>
        <button
          onClick={reset}
          className="bg-primary text-primary-foreground hover:bg-primary/90 mt-4 rounded-md px-4 py-2"
        >
          다시 시도
        </button>
      </div>
    </div>
  )
}
