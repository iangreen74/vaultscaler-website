"use client";

// The homepage picture: an AI assistant meets a gate with fixed rules. The visitor picks a request and sees the answer.
import { useState } from "react";

const REST = { x: 400, open: false, lamp: "#e4483a" };
const REQUESTS = [
  { ask: "Give a new starter access to the shared files", pose: { x: 800, open: true, lamp: "#5fe08a" },
    answer: "Let through. The rules allow it for new starters. It is written down, and one press takes it back." },
  { ask: "Give a contractor access to payroll", pose: { x: 440, open: false, lamp: "#f7c948" },
    answer: "Held for Maya. Payroll always needs a person to say yes, however good the reason sounds." },
  { ask: "Delete an old account and its files", pose: { x: 300, open: false, lamp: "#e4483a" },
    answer: "Refused. Deleting can’t be undone, so the assistant is never allowed to do it." },
];

export default function GateScene() {
  const [picked, setPicked] = useState<number | null>(null);
  const pose = picked === null ? REST : REQUESTS[picked].pose;
  return (
    <>
      <div className="firm-scene">
      <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A warehouse. A small robot, the AI assistant, carries a key card towards a barrier. Maya watches from the booth beside it. Beyond the barrier are five lockers, one for each company system.">
      <rect width="1200" height="420" fill="#3346b8" /><g fill="#2a3aa0"><path d="M0 0h1200v40H0z" /><path d="M90 40h16v290H90zM1090 40h16v290h-16z" /></g>
      <g fill="#5263d1"><path d="M330 78h110v74H330zM452 78h110v74H452z" /></g><path d="M330 152l74-74h30l-74 74zM452 152l74-74h20l-74 74z" fill="#6c7be0" />
      {[150, 220, 290].map((x, i) => (
              <g key={x}><path d={`M${x} ${250 - i * 8}h54v${80 + i * 8}h-54z`} fill="#d99a5b" /><path d={`M${x + 22} ${250 - i * 8}h10v26h-10z`} fill="#f3d3a8" /></g>
            ))}
      <path d="M0 330h1200v90H0z" fill="#cfd5f2" /><path d="M0 330h1200v10H0z" fill="#a9b2dd" /><path d="M280 378h640v7H280z" fill="#f7c948" />
      {["Files", "Email", "Sales", "Orders", "Payroll"].map((name, i) => (
              <g key={name}><path d={`M${770 + i * 62} 200h54v130h-54z`} fill="#dfe4ff" /><path d={`M${814 + i * 62} 256h4v20h-4z`} fill="#1c2566" />
                <text x={797 + i * 62} y="228" textAnchor="middle" fill="#1c2566" fontFamily="inherit" fontWeight="700" fontSize="17">{name}</text></g>
            ))}
      <g><path d="M492 190h108v146H492z" fill="#1c2566" /><path d="M484 180h124v14H484z" fill="#f7c948" /><path d="M502 204h88v72h-88z" fill="#dfe4ff" />
      <path d="M516 276c0-24 12-34 31-34s31 10 31 34z" fill="#e4483a" /><path d="M547 242c14 0 31 10 31 34h-18c0-18-6-28-13-34z" fill="#c23527" /><path d="M540 232h14v14h-14z" fill="#a96a44" />
      <path d="M527 226c-4-28 44-28 40 0 0 16-3 28-3 28h-34s-3-12-3-28z" fill="#2b1a1a" /><ellipse cx="547" cy="226" rx="14" ry="17" fill="#c98558" /><path d="M532 222c4-16 28-16 30 0-10 0-18-3-22-8-2 5-5 8-8 8z" fill="#2b1a1a" />
      <circle cx="541" cy="228" r="1.8" /><circle cx="553" cy="228" r="1.8" /><path d="M542 235q5 4 10 0" fill="none" stroke="#7a3a22" strokeWidth="2" strokeLinecap="round" />
      <path d="M492 276h108v10H492z" fill="#f7c948" /><text x="546" y="314" textAnchor="middle" fill="#fff" fontFamily="inherit" fontWeight="700" fontSize="22">Maya</text></g>
      <path d="M600 280h14v96h-14z" fill="#1c2566" /><circle cx="607" cy="268" r="10" fill={pose.lamp} />
      <g className="firm-arm" style={{ transform: `rotate(${pose.open ? -72 : 0}deg)` }}><path d="M600 286h124v14H600z" fill="#fff" /><path d="M622 286h20l-8 14h-20zM662 286h20l-8 14h-20zM702 286h20l-8 14h-20z" fill="#e4483a" /></g>
      <g className="firm-bot" style={{ transform: `translateX(${pose.x}px)` }}><ellipse cx="0" cy="386" rx="42" ry="7" fill="#a9b2dd" /><circle cx="-18" cy="376" r="10" fill="#161b45" /><circle cx="18" cy="376" r="10" fill="#161b45" />
      <rect x="-34" y="318" width="68" height="52" rx="12" fill="#fff" /><path d="M14 318h8a12 12 0 0 1 12 12v28a12 12 0 0 1-12 12h-8z" fill="#d9def6" />
      <path d="M-3 270h6v14h-6z" fill="#161b45" /><circle cx="0" cy="268" r="6" fill="#f7c948" /><rect x="-28" y="280" width="56" height="40" rx="12" fill="#fff" /><rect x="-21" y="288" width="42" height="24" rx="8" fill="#161b45" />
      <circle cx="-8" cy="300" r="4" fill="#8fe3ff" /><circle cx="8" cy="300" r="4" fill="#8fe3ff" />
      <g><rect x="26" y="332" width="42" height="28" rx="4" fill="#f7c948" /><path d="M32 340h16v5H32zM32 349h28v4H32z" fill="#161b45" /></g><path d="M22 344h12" stroke="#161b45" strokeWidth="6" strokeLinecap="round" /></g>
      </svg>
      </div>
      <section className="firm-band firm-try" aria-labelledby="gate-title">
        <div className="firm-in">
          <h2 id="gate-title">Send the assistant to the gate</h2>
          <p>Every change it wants to make meets a gate that follows fixed rules. There is no AI in the gate. Pick a request.</p>
          <div className="firm-row">
            {REQUESTS.map((r, i) => (
              <button key={r.ask} type="button" aria-pressed={picked === i} onClick={() => setPicked(i)}>{r.ask}</button>
            ))}
          </div>
          <p className="firm-said" aria-live="polite">
            {picked === null ? "The gate has three answers: let it through, ask a person, or refuse." : REQUESTS[picked].answer}
          </p>
          <p>Maya and her company, Larkspur Supply, are invented. The gate is real: a working version runs in the cloud, and you can watch it on a call.</p>
        </div>
      </section>
    </>
  );
}
