import Compatibility from '@/components/Compatibility'

export const metadata = {
  title: 'BaZi Love & Relationship Compatibility Calculator',
  description:
    'Compare two birth charts through their Day Masters, spouse palaces, elements and useful elements. Either birth time can be unknown.',
  alternates: { canonical: 'https://veilsame.com/bazi-compatibility' },
}
export default function Page() {
  return (
    <main className="almanac">
      <div className="content-width standalone">
        <span className="kicker ruled">Relationship almanac</span>
        <h1>
          BaZi Love &amp; Relationship
          <br />
          <em>Compatibility Calculator</em>
        </h1>
        <p className="lede">
          Start with the two day pillars. See where your charts share an
          element, where their rhythms differ, and what those patterns invite
          you to discuss.
        </p>
        <Compatibility />
      </div>
    </main>
  )
}
