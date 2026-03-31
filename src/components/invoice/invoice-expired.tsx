// 만료된 견적서 안내 컴포넌트 (금액/항목 비노출 시 표시)
export function InvoiceExpired() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
        <span className="text-2xl">⚠️</span>
      </div>
      <h2 className="mb-2 text-xl font-bold">견적서가 만료되었습니다</h2>
      <p className="text-muted-foreground text-sm">
        이 견적서의 유효 기간이 종료되었습니다.
      </p>
      <p className="text-muted-foreground mt-1 text-sm">
        최신 견적서가 필요하시면 담당자에게 문의해 주세요.
      </p>
    </div>
  )
}
