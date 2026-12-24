'use client';

import { useState } from 'react';
import Link from 'next/link';
import { trackNavClick } from '@/lib/analytics';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'What you can buy', href: '/#work' },
  { label: 'How it goes', href: '/#how' },
  { label: 'Questions', href: '/#ask' },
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
      <nav aria-label="Main" className="fixed top-0 left-0 right-0 z-50 bg-[#1c2566]" onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}>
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
                  className="whitespace-nowrap text-base text-white hover:underline underline-offset-4"
                >
                  {l.label}
                </Link>
              ))}

            </div>

            <button
              type="button"
              className="md:hidden p-3 -mr-3 text-white"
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
          <div id="mobile-navigation" className="md:hidden bg-[#1c2566] border-t border-white/20">
            <div className="px-5 py-3">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => onNav(l.label)}
                  className="block px-1 py-3 text-base text-white hover:underline border-b border-white/20 last:border-0"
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
