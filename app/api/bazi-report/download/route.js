import { downloadReport } from '@/lib/bazi-order'
export const runtime = 'nodejs'
export function POST(request) { return downloadReport(request) }
