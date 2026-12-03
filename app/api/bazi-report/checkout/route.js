import { checkoutStatus, createCheckout } from '@/lib/bazi-order'
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export function GET() { return checkoutStatus() }
export function POST(request) { return createCheckout(request) }
