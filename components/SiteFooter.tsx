import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-ink" role="contentinfo">
      <div className="studio-container py-12">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
          <div>
            <Link href="/" className="studio-wordmark">VaultScaler</Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Independent game studio. Founded by Ian Green.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-7 gap-y-4 text-sm" aria-label="Footer">
            <Link href="/#transmission" className="text-muted hover:text-bone transition-colors">Transmission</Link>
            <Link href="/#studio" className="text-muted hover:text-bone transition-colors">The studio</Link>
            <Link href="/contact/" className="text-muted hover:text-bone transition-colors">Contact</Link>
            <Link href="/privacy/" className="text-muted hover:text-bone transition-colors">Website privacy</Link>
          </nav>
        </div>
        <div className="mt-10 pt-6 border-t border-line/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-sm text-muted">
          <p>VaultScaler Inc. &middot; &copy; 2026</p>
          <Link href="/takes/support/" className="underline underline-offset-4 hover:text-bone transition-colors">Takes support</Link>
        </div>
      </div>
    </footer>
  );
}
