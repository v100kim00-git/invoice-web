import { z } from 'zod'

export const invoiceItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1, '품목명은 필수입니다'),
  quantity: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
  amount: z.number().nonnegative(),
})

export const issuerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
})

export const invoiceStatusSchema = z.enum(['유효', '만료', '검토중'])

export const invoiceSchema = z.object({
  id: z.string().min(1),
  projectName: z.string().min(1),
  clientName: z.string().min(1),
  issuedAt: z.string().datetime({ offset: true }),
  expiresAt: z.string().datetime({ offset: true }),
  status: invoiceStatusSchema,
  items: z.array(invoiceItemSchema).min(1),
  subtotal: z.number().nonnegative(),
  tax: z.number().nonnegative(),
  total: z.number().nonnegative(),
  memo: z.string().optional(),
  issuer: issuerSchema,
})

export type InvoiceSchema = z.infer<typeof invoiceSchema>
