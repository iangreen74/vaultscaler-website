import Link from 'next/link';
import { TRANSMISSION } from '@/lib/site';

export default function SiteFooter() {
  return (
    <footer className="bg-[#1c2566] text-white" role="contentinfo">
      <div className="studio-container py-12">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
          <div>
            <Link href="/" className="studio-wordmark">VaultScaler</Link>
            <p className="mt-4 text-sm leading-relaxed text-white">
              A one-person consultancy, run by Ian Green.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-7 gap-y-4 text-sm" aria-label="Footer">
            <Link href="/#work" className="hover:underline underline-offset-4">What you can buy</Link>
            <Link href="/contact/" className="hover:underline underline-offset-4">Contact</Link>
            <Link href="/privacy/" className="hover:underline underline-offset-4">Website privacy</Link>
          </nav>
        </div>
        <div className="mt-10 pt-6 border-t border-white/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-sm text-white">
          <p>&copy; 2026 VaultScaler</p>
          <p>
            We also make a video game, <a href={TRANSMISSION.url} className="underline underline-offset-4 hover:no-underline">Transmission</a>.
          </p>
          <Link href="/takes/support/" className="underline underline-offset-4 hover:no-underline">Takes support</Link>
        </div>
      </div>
    </footer>
  );
}
