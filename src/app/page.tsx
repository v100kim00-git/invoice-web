export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="space-y-4 px-4 text-center">
        <h1 className="text-3xl font-bold">Invoice Web Viewer</h1>
        <p className="text-muted-foreground">
          Notion 기반 견적서 웹 뷰어입니다.
        </p>
        <p className="text-muted-foreground text-sm">
          견적서는 공유받은 링크(
          <code className="bg-muted rounded px-1 py-0.5 font-mono text-xs">
            /invoice/[id]
          </code>
          )를 통해 확인할 수 있습니다.
        </p>
      </div>
    </div>
  )
}
