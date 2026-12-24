import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy | VaultScaler',
  description:
    "How vaultscaler.com and VaultScaler handle data: no cookies, no tracking scripts, visits counted from server records kept for 30 days. Takes has its own privacy page.",
  alternates: { canonical: `${SITE.url}/privacy/` },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <section className="py-20 md:py-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <h1 className="font-firm font-bold text-4xl md:text-5xl text-firm-ink">Privacy</h1>
        <p className="mt-3 text-sm text-firm-soft">Last updated: December 24, 2026</p>

        <div className="mt-12 space-y-10">
          <div>
            <h2 className="font-firm font-bold text-xl text-firm-ink mb-3">This website</h2>
            <p className="text-firm-soft leading-relaxed">
              We count visits to vaultscaler.com. The site sets no cookies and loads no tracking scripts. Instead,
              Amazon Web Services, which hosts the site, writes a record of each request: the date and time, the page
              and anything added to its address after a question mark, the internet address and country it came from, the browser, and the page that linked here.
            </p>
            <p className="mt-4 text-firm-soft leading-relaxed">
              We use these records to see how many people visit, which pages they read and how they found us. We do not
              use them to work out who you are, and we do not sell or share them. Records are deleted after 30 days. The
              copy we count from is on our own computer, and if that is switched off, it is cleared when it next starts.
              After that we keep only daily totals, which contain no internet addresses.
            </p>
          </div>

          <div>
            <h2 className="font-firm font-bold text-xl text-firm-ink mb-3">Takes</h2>
            <p className="text-firm-soft leading-relaxed">
              Takes, our Mac app, records and transcribes on your Mac and has no account or analytics. It uses the
              internet only to check for and download updates. The details are on the{' '}
              <a href="/takes/privacy/" className="text-firm-ink underline underline-offset-4 hover:no-underline">Takes privacy page</a>.
            </p>
          </div>

          <div>
            <h2 className="font-firm font-bold text-xl text-firm-ink mb-3">Email</h2>
            <p className="text-firm-soft leading-relaxed">
              If you write to us, we receive what you send and use it only to reply. We never sell, rent or share it.
            </p>
          </div>

          <div>
            <h2 className="font-firm font-bold text-xl text-firm-ink mb-3">Your rights &amp; contact</h2>
            <p className="text-firm-soft leading-relaxed">
              Ask us to delete your messages or stop contacting you at any time, and send any questions about this
              notice, to{' '}
              <a href={`mailto:${SITE.email}`} className="text-firm-ink underline underline-offset-4 hover:no-underline">{SITE.email}</a>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
