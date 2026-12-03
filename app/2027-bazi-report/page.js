import { calculateBazi } from '@/lib/bazi'
import { exampleBirth } from '@/lib/birth-example'
import { reportSections } from '@/lib/bazi-report'
import ReportCheckout from '@/components/ReportCheckout'
import './report.css'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Personal BaZi & 2027 Fire Goat Printable PDF',
  description: 'Read a complete free sample, including all twelve solar-term months. A personalized printable report is $9.99 once.',
  alternates: { canonical: 'https://veilsame.com/2027-bazi-report' },
}

export default function ReportPage() {
  const chart = calculateBazi(exampleBirth)
  const sections = reportSections(chart)
  return <main className="almanac report-page">
    <header className="content-width report-hero">
      <div className="hero-text">
        <span className="kicker ruled">Veil Almanac · Printable edition</span>
        <h1>Personal BaZi &amp; the <em>2027 Fire Goat</em> year</h1>
        <p>Follow your birth chart from its recorded clock time through eight decades of luck and twelve solar-term months.</p>
        <p className="report-price"><strong>$9.99 one-time</strong> · No subscription</p>
        <a className="report-link" href="/api/bazi-report/sample-pdf" download>Download free sample PDF</a>
        <a className="report-secondary" href="#order">Personal report</a>
      </div>
      <aside className="report-cover" aria-label="Sample edition cover">
        <span>V E I L&nbsp; / &nbsp;A L M A N A C</span>
        <h2>The Fire Goat<br /><em>yearbook</em></h2>
        <div className="report-cover-year">2027</div>
        <small>Beijing sample edition<br />Yang Wood Day Master</small>
      </aside>
    </header>
    <div className="content-width">
      <section className="report-intro" id="sample">
        <span className="kicker">Complete fictional sample</span>
        <h2>Inside the report</h2>
        <p>Born in Beijing on December 13, 1998 at noon. Read the full ten-section sample below, or download the same chart as a print-ready PDF without an email or login.</p>
        <ol className="report-toc">{sections.map(s => <li key={s.id}><a href={'#sample-' + s.id}>{s.title}</a></li>)}</ol>
      </section>
      {sections.map(section => <section className="report-section" key={section.id} id={'sample-' + section.id}>
        <h2>{section.title}</h2>
        {section.intro && <p>{section.intro}</p>}
        <div className={'report-blocks' + (section.id === 'months' ? ' report-months' : '')}>
          {section.items.map(item => <article key={item.title}>
            <h3>{item.title}</h3>
            {item.lines.map((line,i) => <p key={i}>{line}</p>)}
          </article>)}
        </div>
      </section>)}
      <div id="order"><ReportCheckout initialConfigured={Boolean(process.env.STRIPE_SECRET_KEY)} /></div>
    </div>
  </main>
}
