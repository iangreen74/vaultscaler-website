"use client";

// The board on the recovery demonstration: six systems, what the backup report said and what the drill found.
import { useRef, useState } from "react";

export type Drill = { system: string; verdict: string; checks: { name: string; ok: boolean; found: string; fix: string }[] };
const tone = (verdict: string) => (verdict === "Comes back" ? "whole" : verdict === "Does not come back" ? "gone" : "part");

export default function DrillBoard({ drills }: { drills: Drill[] }) {
  const [picked, setPicked] = useState(drills.length - 1);
  const panel = useRef<HTMLDivElement>(null);
  const one = drills[picked];
  const fixes = one.checks.filter((c) => !c.ok);
  const pick = (i: number) => {
    setPicked(i);
    if (window.innerWidth <= 760) panel.current?.scrollIntoView();   // on a phone the result is below the list
  };
  return (
    <div className="drill">
      <div className="drill-list" role="group" aria-label="The six systems">
        {drills.map((d, i) => (
          <button key={d.system} type="button" aria-pressed={i === picked} onClick={() => pick(i)}>
            <span><strong>{d.system}</strong><br />Backup report: succeeded</span>
            <span className={`drill-tag drill-${tone(d.verdict)}`}>{d.verdict}</span>
          </button>
        ))}
      </div>
      <div className="drill-one" ref={panel} aria-live="polite">
        <h2>{one.system}</h2>
        <ul>
          {one.checks.map((c) => (
            <li key={c.name}><span className={c.ok ? "drill-yes" : "drill-no"}>{c.ok ? "Yes" : "No"}</span><div><strong>{c.name}</strong><p>{c.found}</p></div></li>
          ))}
        </ul>
        {one.verdict === "Does not come back" && <p>The other checks need a system that starts.</p>}
        {fixes.length > 0 && <div className="drill-fix"><strong>What to fix</strong>{fixes.map((c) => <p key={c.name}>{c.fix}</p>)}</div>}
      </div>
    </div>
  );
}
