import Link from 'next/link'
import Calculator from './Calculator'
import WorkedExample from './WorkedExample'
import { guides, masters, elementDescriptions } from '@/lib/almanac'
import { stems } from '@/lib/bazi'
const paths = {
  home: '/',
  bazi: '/bazi-calculator',
  elements: '/five-elements-calculator',
  forecast: '/2027-bazi-forecast',
}
const home = {
  title: 'Free BaZi & Five Elements Birth Chart',
  intro:
    'Find your Four Pillars, Day Master and elemental balance. Trace your ten-year Luck Pillars and read a personal preview of the 2027 Fire Goat year.',
}
export function pageMetadata(key) {
  const { title, intro } = guides[key] || home
  const url = 'https://veilsame.com' + paths[key]
  return {
    title,
    description: intro,
    alternates: { canonical: url },
    openGraph: { title, description: intro, url, type: 'website' },
  }
}
const featured = [
  [
    'five-elements-personality',
    'The Five Elements of personality',
    'five-elements-personality-hero',
  ],
  [
    '2026-2027-energy-forecast',
    'From 2026 to the Fire Goat year',
    '2026-2027-energy-forecast-hero',
  ],
  [
    'destiny-number-meaning',
    'Reading your destiny number',
    'destiny-number-meaning-hero',
  ],
]
export default function AlmanacPage({ edition = 'home' }) {
  const guide = guides[edition] || home
  const faq = guide.faqs
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: guide.title,
        url: 'https://veilsame.com' + paths[edition],
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      ...(faq
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faq.map(([name, text]) => ({
                '@type': 'Question',
                name,
                acceptedAnswer: { '@type': 'Answer', text },
              })),
            },
          ]
        : []),
    ],
  }
  return (
    <main className="almanac">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className={'hero hero-' + edition}>
        <div className="hero-inner">
          <div className="hero-text">
            <div className="kicker ruled">
              {edition === 'forecast'
                ? 'Annual edition · Fire Goat'
                : 'Veil Almanac'}
            </div>
            <h1>
              {edition === 'home' ? (
                <>
                  Free BaZi &amp;
                  <br />
                  <em>Five Elements</em>
                  <br />
                  Birth Chart
                </>
              ) : edition === 'elements' ? (
                <>
                  Five Elements
                  <br />
                  <em>Birth Chart</em> Calculator
                </>
              ) : edition === 'forecast' ? (
                <>
                  2027 <em>Fire Goat</em>
                  <br />
                  BaZi Forecast
                </>
              ) : (
                <>
                  BaZi Birth Chart
                  <br />
                  <em>Calculator</em>
                </>
              )}
            </h1>
            <p>{guide.intro}</p>
            <div className="hero-note">
              <span>✧</span> Free reading <i /> No signup
              {edition !== 'home' && <a href="#worked-example">Read the worked example</a>}
            </div>
          </div>
          <figure className="dial">
            <img
              src="/images/solar-dial.svg"
              alt="Engraved celestial dial showing the 24 solar terms and twelve Earthly Branches"
            />
            <figcaption>
              {edition === 'elements' ? (
                <span className="element-key">
                  Wood · Fire · Earth · Metal · Water
                </span>
              ) : edition === 'forecast' ? (
                <>Lichun · 4 February 2027</>
              ) : (
                <>24 Solar Terms</>
              )}
            </figcaption>
          </figure>
        </div>
      </div>
      <div className="content-width">
        <Calculator />
        {edition !== 'home' && <WorkedExample edition={edition} />}
        {faq && (
          <section className="reference">
            <span className="kicker">Reading the almanac</span>
            <h2>{guide.heading}</h2>
            <p>{guide.body}</p>
            {edition === 'bazi' && (
              <p>
                The year turns at Lichun and each month begins at its opening
                Jie solar term. The calculator compares your birth instant with
                those boundaries, then reads the day and hour on your chosen
                local clock.
              </p>
            )}
            {edition === 'elements' && (
              <div className="reference-list">
                {Object.entries(elementDescriptions).map(([name, desc]) => (
                  <p key={name}>
                    <b>{name}</b>
                    {desc}
                  </p>
                ))}
              </div>
            )}
            {edition !== 'bazi' && (
              <>
                <h3>
                  {edition === 'forecast'
                    ? 'The Fire Goat year for each Day Master'
                    : 'Ten Day Master archetypes'}
                </h3>
                <div className="master-grid">
                  {masters.map((m, i) => (
                    <article key={m.name}>
                      <span className="mini-seal">{stems[i].glyph}</span>
                      <div>
                        <span className="kicker">
                          {stems[i].name} · {stems[i].polarity}{' '}
                          {stems[i].element}
                        </span>
                        <h4>{m.name}</h4>
                        <p>
                          {edition === 'forecast' ? m.theme : m.description}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
            <h2>Frequently asked questions</h2>
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </section>
        )}
        {edition === 'home' && (
          <section className="featured">
            <div className="section-head">
              <h2>Featured guides</h2>
              <Link href="/blog">All guides</Link>
            </div>
            <div className="guide-grid">
              {featured.map(([slug, label, img]) => (
                <Link key={slug} href={'/blog/' + slug}>
                  <img
                    loading="lazy"
                    src={'/images/guides/' + img + '.webp'}
                    alt=""
                  />
                  <h3>{label}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
