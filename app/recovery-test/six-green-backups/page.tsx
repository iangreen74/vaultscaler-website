// A real run of the recovery platform on an invented company. drill.json is the platform's own output.
import type { Metadata } from "next";
import DrillBoard from "@/components/DrillBoard";
import { SITE } from "@/lib/site";
import drills from "./drill.json";
import "@/app/firm.css";

const title = "Six backups reported success. One was whole. | VaultScaler";
const description = "A demonstration recovery test on six real databases of an invented company: what came back from the backups, what did not, and how the test is built.";
const url = `${SITE.url}/recovery-test/six-green-backups/`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "article", images: [SITE.picture] },
  twitter: { card: "summary_large_image", title, description, images: [SITE.picture] },
};

const WHY = [
  { q: "It restores everything, every time", a: "PostgreSQL’s own check of a full copy finds the damaged payroll file and passes three other copies that are not whole. It cannot check the invoices, which are a different kind of backup." },
  { q: "It signs in as the staff do", a: "An administrator can open a system that nobody at the counter can use." },
  { q: "The copy is shut in", a: "The restored system runs with no network, and it can change nothing outside its own folder. So it cannot send emails, take payments or touch the backup it came from. That is tested before every restore." },
  { q: "You can tell if a result was changed later", a: "Each result is sealed together with the one before it, and you keep the last seal. If anyone changes an old result, the record no longer leads to your seal." },
  { q: "Another kind of backup is one more part", a: "It handles two kinds today. The checks are written for this company’s tables, so a real system needs its own." },
  { q: "More systems means more runners", a: "A runner keeps nothing between drills. One four-processor machine did 48 of these small restores in about 10 seconds. Real ones are larger, and their first drill gives the true time." },
];

export default function Page() {
  return (
    <div className="firm">
      <section className="firm-band firm-top">
        <div className="firm-in">
          <h1>Six backups reported success. One was whole.</h1>
          <p>Larkspur Supply is an invented company, but the databases are real. At 16:20 it loses every server. Its backup report is all green, so each system was restored in a separate place to see what came back.</p>
          <DrillBoard drills={drills} />
        </div>
      </section>
      <section className="firm-band" aria-labelledby="witness">
        <div className="firm-in">
          <h2 id="witness">A backup cannot tell you what it left out</h2>
          <p>The invoices backup was valid and loaded without an error. It held a quarter of the invoices, because the account that made it was only allowed to see one branch. PostgreSQL warns about that, and someone had switched the warning off. Nothing inside the backup could show that.</p>
          <p>So the live system keeps a witness: every hour it writes down how many records it holds and a fingerprint of all of them, and that note is stored somewhere else. The drill compares what came back with the note.</p>
          <div className="drill-map">
            <svg viewBox="0 0 1000 330" role="img" aria-label="The live system writes copies to the backup store and fingerprints to a separate witness store. The drill reads both, restores, compares, times and clears away, and writes sealed results. The restored copy has no network." fontFamily="inherit" fontSize="17" fill="#161b45">
              <defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0l10 5-10 5z" fill="#161b45" /></marker></defs>
              <g stroke="#161b45" strokeWidth="2.5" fill="none" >
                {["M190 145L322 75", "M190 185L322 255", "M500 75L632 140", "M500 255L632 190", "M810 165L852 165"].map((d) => <path key={d} d={d} markerEnd="url(#tip)" />)}
              </g>
              <path d="M10 115h180v100H10z" fill="#1c2566" /><path d="M325 30h175v90H325z" fill="#cfd5f2" /><path d="M325 210h175v90H325z" fill="#f7c948" /><path d="M635 95h175v140H635z" fill="#3346b8" /><path d="M855 115h135v100H855z" fill="#cfd5f2" />
              <g fontWeight="600" textAnchor="middle">
                <text x="100" y="172" fill="#fff">Live system</text><text x="412" y="81">Backup store</text><text x="412" y="261">Witness store</text>
                <text x="722" y="150" fill="#fff">Drill: restore,</text><text x="722" y="174" fill="#fff">compare, time,</text><text x="722" y="198" fill="#fff">clear away</text>
                <text x="922" y="160">Sealed</text><text x="922" y="182">results</text>
              </g>
              <g fontSize="16"><text x="172" y="88">copies, log</text><text x="150" y="250">fingerprint,</text><text x="150" y="270">hourly</text><text x="572" y="88">reads</text><text x="572" y="252">reads</text>
                <text x="412" y="171" textAnchor="middle">The restored copy has no network</text></g>
            </svg>
          </div>
        </div>
      </section>
      <section className="firm-band firm-tint" aria-labelledby="why">
        <div className="firm-in">
          <h2 id="why">Why it is built this way</h2>
          <dl>{WHY.map((x) => <div key={x.q}><dt>{x.q}</dt><dd>{x.a}</dd></div>)}</dl>
        </div>
      </section>
      <section className="firm-band" aria-labelledby="not">
        <div className="firm-in">
          <h2 id="not">What it does not prove</h2>
          <ul>
            <li>That your people know what to do on the day. That takes a rehearsal.</li>
            <li>That an attacker could not delete the backups. That is a review of who can do what.</li>
            <li>That the records were right before they were backed up.</li>
            <li>Anything about databases other than PostgreSQL, so far.</li>
          </ul>
          <p>This is a demonstration, not a client story. The faults were put in on purpose. The clock is invented: the working day ran in seconds. The restore times, counts and fingerprints are from a real run on small databases.</p>
        </div>
      </section>
      <section className="firm-band firm-start" aria-labelledby="ask">
        <div className="firm-in">
          <h2 id="ask">Would yours come back?</h2>
          <p>The <a className="firm-more" href="/recovery-test/">recovery test</a> answers that for one of your own systems.</p>
          <p><a className="firm-mail" href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
        </div>
      </section>
    </div>
  );
}
