export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="space-y-4 px-4 text-center">
        <h1 className="text-2xl font-bold">견적서를 찾을 수 없습니다</h1>
        <p className="text-muted-foreground">
          요청하신 견적서가 존재하지 않거나 잘못된 링크입니다.
        </p>
        <p className="text-muted-foreground text-sm">
          관리자에게 올바른 링크를 요청해 주세요.
        </p>
      </div>
    </div>
  )
}
