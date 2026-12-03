import SiteShell from '@/components/SiteShell'
import './almanac.css'
export const metadata = {
  metadataBase: new URL('https://veilsame.com'),
  title: {
    default: 'Veil · Free BaZi & Five Elements Birth Chart',
    template: '%s | Veil',
  },
  description:
    'Read your Four Pillars, explore the Five Elements and discover your personal 2027 Fire Goat forecast in the Veil almanac.',
}
export default function RootLayout({ children }) {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'Veil by Wonlv',
        url: 'https://veilsame.com',
        email: 'support@veilsame.com',
      },
      { '@type': 'WebSite', name: 'Veil', url: 'https://veilsame.com' },
    ],
  }
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  )
}
