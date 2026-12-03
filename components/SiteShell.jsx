'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
const links = [
  ['/bazi-calculator', 'BaZi Calculator'],
  ['/five-elements-calculator', 'Five Elements'],
  ['/2027-bazi-forecast', '2027 Forecast'],
  ['/bazi-compatibility', 'Compatibility'],
  ['/2027-bazi-report', 'PDF Report'],
  ['/blog', 'Guides'],
]
export default function SiteShell({ children }) {
  const [open, setOpen] = useState(false)
  const path = usePathname()
  const trigger = useRef(null)
  useEffect(() => setOpen(false), [path])
  const nav = links.map(([url, label]) => (
    <Link
      aria-current={path === url ? 'page' : undefined}
      onClick={() => setOpen(false)}
      href={url}
      key={url}
    >
      {label}
    </Link>
  ))
  return (
    <>
      <header
        className="mast"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setOpen(false)
            trigger.current?.focus()
          }
        }}
      >
        <div className="mast-inner">
          <Link className="brand" href="/">
            <span aria-hidden="true">✴</span> VEIL
          </Link>
          <button
            className="menu-toggle"
            ref={trigger}
            aria-controls="main-nav"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? 'Close ×' : 'Menu ☰'}
          </button>
          <nav
            id="main-nav"
            className={open ? 'revealed' : ''}
            aria-label="Main"
          >
            {nav}
          </nav>
        </div>
      </header>
      {children}
      <footer className="sitefoot">
        <Link className="brand" href="/">
          VEIL
        </Link>
        <nav aria-label="Footer">
          {nav}
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </footer>
    </>
  )
}
