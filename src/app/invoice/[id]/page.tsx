// TODO: Notion API 데이터 조회 및 견적서 렌더링 (F001, F002, F003)
export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-muted-foreground">견적서 ID: {id} (구현 예정)</p>
    </div>
  )
}
