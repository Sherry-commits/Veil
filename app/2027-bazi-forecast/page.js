import AlmanacPage, { pageMetadata } from '@/components/AlmanacPage'
export const metadata = pageMetadata('forecast')
export default function Page() {
  return <AlmanacPage edition="forecast" />
}
