import AlmanacPage, { pageMetadata } from '@/components/AlmanacPage'
export const metadata = { ...pageMetadata('home'), metadataBase: null }
export default function Page() {
  return <AlmanacPage edition="home" />
}
