import { calculateBazi } from '@/lib/bazi'
import { exampleBirth } from '@/lib/birth-example'
import { createReportPdf } from '@/lib/bazi-pdf'
import { pdfResponse } from '@/lib/bazi-order'
export const runtime = 'nodejs'
export async function GET() { return pdfResponse(await createReportPdf(calculateBazi(exampleBirth), true), true) }
