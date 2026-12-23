import { NextResponse } from 'next/server'
import {
  checkRateLimit,
  getClientIdentifier,
  readJsonBodyWithLimit,
  validateClientErrorLog,
} from '@/lib/api-security'

export async function POST(req: Request) {
  try {
    const rate = checkRateLimit(`log-error:${getClientIdentifier(req)}`, {
      limit: 20,
      windowMs: 60_000,
    })
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many error reports' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } },
      )
    }

    const parsedBody = await readJsonBodyWithLimit(req, 8 * 1024)
    if (!parsedBody.ok) {
      return NextResponse.json({ success: false, error: parsedBody.error }, { status: parsedBody.status })
    }

    const validated = validateClientErrorLog(parsedBody.data)
    if (!validated.ok) {
      return NextResponse.json({ success: false, error: validated.error }, { status: 400 })
    }

    const { message, stack, source } = validated.data
    if (process.env.NODE_ENV === 'development') {
      console.error('[client-error]', {
        message,
        ...(source ? { source } : {}),
        ...(stack ? { stack } : {}),
      })
    } else {
      console.error('[client-error]', {
        message,
        ...(source ? { source } : {}),
      })
    }
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to process error log' }, { status: 500 })
  }
}
