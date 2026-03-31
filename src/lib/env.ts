import { z } from 'zod'

const envSchema = z.object({
  NOTION_API_KEY: z.string().min(1, 'NOTION_API_KEY is required'),
  NOTION_INVOICE_DB_ID: z.string().min(1, 'NOTION_INVOICE_DB_ID is required'),
  NOTION_ITEM_DB_ID: z.string().min(1, 'NOTION_ITEM_DB_ID is required'),
})

export type Env = z.infer<typeof envSchema>

let _env: Env | undefined

// 빌드 시 환경변수 미설정 대응: 최초 호출 시 검증 (lazy evaluation)
export function getEnv(): Env {
  if (!_env) {
    _env = envSchema.parse({
      NOTION_API_KEY: process.env.NOTION_API_KEY,
      NOTION_INVOICE_DB_ID: process.env.NOTION_INVOICE_DB_ID,
      NOTION_ITEM_DB_ID: process.env.NOTION_ITEM_DB_ID,
    })
  }
  return _env
}
