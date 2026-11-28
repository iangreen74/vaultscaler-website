'use client';

import { useState } from 'react';
import Link from 'next/link';
import { trackNavClick } from '@/lib/analytics';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Transmission', href: '/#transmission' },
  { label: 'The studio', href: '/#studio' },
  { label: 'Contact', href: '/contact/' },
] as const;

export default function Navigation() {
  const [open, setOpen] = useState(false);

  const onNav = (label: string) => {
    trackNavClick(label);
    setOpen(false);
  };

  return (
    <>
      <div aria-hidden className="h-20" />
      <nav aria-label="Main" className="fixed top-0 left-0 right-0 z-50 bg-ink/95 backdrop-blur-xl border-b border-line" onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}>
        <div className="studio-container">
          <div className="flex justify-between items-center h-20">
            <Link
              href="/"
              onClick={() => onNav('Logo')}
              className="flex items-center group"
            >
              <span className="studio-wordmark">
                VaultScaler
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-4 lg:gap-9">
              {NAV_LINKS.slice(1).map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => trackNavClick(l.label)}
                  className="whitespace-nowrap text-sm text-muted hover:text-bone transition-colors"
                >
                  {l.label}
                </Link>
              ))}

            </div>

            <button
              type="button"
              className="md:hidden p-2 -mr-2 text-muted hover:text-bone"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                {open ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {open && (
          <div id="mobile-navigation" className="md:hidden bg-ink border-t border-line">
            <div className="px-5 py-3">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => onNav(l.label)}
                  className="block px-1 py-3 text-base text-muted hover:text-bone border-b border-line/60 last:border-0"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
