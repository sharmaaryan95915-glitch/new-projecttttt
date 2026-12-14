import type { ComponentType } from 'react';
import { INTERNSHIP_IMAGES } from '../../config/portal';

type Scene = keyof typeof INTERNSHIP_IMAGES;

const SKIN = ['#f1c7a5', '#c98f6b', '#8d5a3b', '#e0ac85'];

function Person({ x, y, s = 1, skin = SKIN[0], shirt = '#2F6EF6', hair = '#1b2236' }: { x: number; y: number; s?: number; skin?: string; shirt?: string; hair?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-26 60 C-26 30 -16 20 0 20 C16 20 26 30 26 60 Z" fill={shirt} />
      <rect x="-5" y="10" width="10" height="12" rx="4" fill={skin} />
      <circle cx="0" cy="0" r="14" fill={skin} />
      <path d="M-14 -2 C-14 -16 14 -18 14 -2 C10 -8 -6 -10 -14 -2 Z" fill={hair} />
    </g>
  );
}

function Office() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="o-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc8ff" />
          <stop offset="1" stopColor="#d9f1ff" />
        </linearGradient>
        <linearGradient id="o-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef4fc" />
          <stop offset="1" stopColor="#dbe6f6" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#o-wall)" />
      {/* window with city */}
      <rect x="40" y="30" width="200" height="130" rx="8" fill="url(#o-sky)" />
      <g fill="#5d86c9" opacity="0.55">
        <rect x="52" y="92" width="22" height="68" />
        <rect x="78" y="70" width="28" height="90" />
        <rect x="110" y="100" width="18" height="60" />
        <rect x="132" y="58" width="30" height="102" />
        <rect x="166" y="88" width="24" height="72" />
        <rect x="194" y="76" width="34" height="84" />
      </g>
      <g fill="#ffffff" opacity="0.7">
        {[0, 1, 2, 3, 4].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={138 + c * 12} y={66 + r * 16} width="6" height="8" />))}
      </g>
      <rect x="40" y="30" width="200" height="130" rx="8" fill="none" stroke="#ffffff" strokeWidth="6" />
      <line x1="140" y1="30" x2="140" y2="160" stroke="#ffffff" strokeWidth="4" />
      {/* lamp */}
      <path d="M300 40 L330 40 L345 80 L285 80 Z" fill="#2EC6EE" />
      <line x1="315" y1="0" x2="315" y2="40" stroke="#94add6" strokeWidth="3" />
      <ellipse cx="315" cy="82" rx="30" ry="6" fill="#bff3ff" opacity="0.8" />
      {/* plant */}
      <rect x="350" y="180" width="30" height="34" rx="6" fill="#2F6EF6" />
      <g fill="#34c38f">
        <ellipse cx="358" cy="168" rx="8" ry="18" transform="rotate(-20 358 168)" />
        <ellipse cx="372" cy="164" rx="8" ry="20" transform="rotate(18 372 164)" />
        <ellipse cx="365" cy="158" rx="7" ry="20" />
      </g>
      {/* desk */}
      <rect x="20" y="214" width="380" height="14" rx="4" fill="#0a1a3a" />
      <rect x="40" y="228" width="10" height="72" fill="#122548" />
      <rect x="350" y="228" width="10" height="72" fill="#122548" />
      {/* monitor */}
      <rect x="180" y="120" width="140" height="88" rx="8" fill="#0a1a3a" />
      <rect x="188" y="128" width="124" height="70" rx="4" fill="#0f2550" />
      <g fill="#2EC6EE">
        <rect x="198" y="170" width="10" height="20" rx="2" />
        <rect x="214" y="160" width="10" height="30" rx="2" />
        <rect x="230" y="150" width="10" height="40" rx="2" fill="#2F6EF6" />
        <rect x="246" y="164" width="10" height="26" rx="2" />
        <rect x="262" y="142" width="10" height="48" rx="2" fill="#2F6EF6" />
      </g>
      <polyline points="200,156 220,148 238,152 258,138 300,134" fill="none" stroke="#bff3ff" strokeWidth="2" />
      <rect x="242" y="208" width="16" height="8" fill="#122548" />
      {/* person */}
      <Person x={120} y={160} s={1.1} skin={SKIN[1]} shirt="#2F6EF6" />
      <rect x="70" y="206" width="90" height="8" rx="3" fill="#94add6" />
      {/* mug */}
      <rect x="330" y="196" width="14" height="18" rx="3" fill="#ffffff" />
      <path d="M344 200 a5 5 0 0 1 0 10" fill="none" stroke="#ffffff" strokeWidth="3" />
    </svg>
  );
}

function Team() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="t-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f2550" />
          <stop offset="1" stopColor="#06112a" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#t-bg)" />
      {/* screen */}
      <rect x="110" y="26" width="180" height="100" rx="8" fill="#e8f4fd" />
      <rect x="122" y="40" width="70" height="8" rx="4" fill="#2F6EF6" />
      <rect x="122" y="54" width="110" height="5" rx="2.5" fill="#94add6" />
      <circle cx="248" cy="88" r="26" fill="none" stroke="#c5d4ec" strokeWidth="10" />
      <path d="M248 62 A26 26 0 0 1 272 98" fill="none" stroke="#2EC6EE" strokeWidth="10" />
      <g fill="#2F6EF6">
        <rect x="126" y="96" width="12" height="20" rx="2" />
        <rect x="144" y="84" width="12" height="32" rx="2" fill="#2EC6EE" />
        <rect x="162" y="74" width="12" height="42" rx="2" />
        <rect x="180" y="90" width="12" height="26" rx="2" fill="#2EC6EE" />
      </g>
      {/* sticky notes */}
      <g>
        <rect x="26" y="40" width="30" height="30" rx="3" fill="#ffd166" transform="rotate(-6 41 55)" />
        <rect x="62" y="54" width="30" height="30" rx="3" fill="#2EC6EE" transform="rotate(5 77 69)" />
        <rect x="320" y="44" width="30" height="30" rx="3" fill="#ff8fab" transform="rotate(4 335 59)" />
        <rect x="350" y="80" width="30" height="30" rx="3" fill="#ffd166" transform="rotate(-5 365 95)" />
      </g>
      {/* people behind table */}
      <Person x={90} y={170} skin={SKIN[0]} shirt="#2EC6EE" hair="#3b2a20" />
      <Person x={160} y={160} skin={SKIN[2]} shirt="#ffffff" />
      <Person x={240} y={160} skin={SKIN[3]} shirt="#2F6EF6" hair="#5a3825" />
      <Person x={310} y={170} skin={SKIN[1]} shirt="#94add6" />
      {/* table */}
      <ellipse cx="200" cy="250" rx="190" ry="40" fill="#1b335e" />
      <ellipse cx="200" cy="244" rx="190" ry="40" fill="#284476" />
      <rect x="120" y="226" width="50" height="30" rx="3" fill="#0a1a3a" transform="skewX(-10)" />
      <rect x="250" y="228" width="50" height="28" rx="3" fill="#e3ebf7" transform="skewX(10)" />
      <circle cx="200" cy="236" r="8" fill="#ffffff" />
    </svg>
  );
}

function Mentor() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="m-bg" cx="0.3" cy="0.2" r="1">
          <stop offset="0" stopColor="#e8f4fd" />
          <stop offset="1" stopColor="#c5d4ec" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill="url(#m-bg)" />
      <circle cx="330" cy="70" r="90" fill="#2EC6EE" opacity="0.18" />
      {/* bubble */}
      <rect x="230" y="30" width="130" height="64" rx="16" fill="#ffffff" />
      <path d="M262 94 L252 112 L280 94 Z" fill="#ffffff" />
      <circle cx="258" cy="62" r="14" fill="#34c38f" />
      <path d="M251 62 l5 5 9 -10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="280" y="52" width="64" height="7" rx="3.5" fill="#2F6EF6" />
      <rect x="280" y="66" width="44" height="6" rx="3" fill="#94add6" />
      {/* people */}
      <Person x={140} y={130} s={1.25} skin={SKIN[3]} shirt="#0a1a3a" hair="#2b2b2b" />
      <Person x={240} y={150} s={1.1} skin={SKIN[0]} shirt="#2EC6EE" hair="#6b3f24" />
      {/* desk + laptop */}
      <rect x="0" y="232" width="400" height="68" fill="#0a1a3a" />
      <path d="M150 232 L170 186 L270 186 L250 232 Z" fill="#1b335e" />
      <path d="M160 226 L176 192 L262 192 L246 226 Z" fill="#2F6EF6" />
      <rect x="130" y="230" width="150" height="6" rx="3" fill="#94add6" />
      {/* badge */}
      <g transform="translate(60 70)">
        <circle r="30" fill="#2F6EF6" />
        <circle r="22" fill="none" stroke="#bff3ff" strokeWidth="2" strokeDasharray="4 3" />
        <path d="M-12 26 L-18 52 L0 42 L18 52 L12 26" fill="#2EC6EE" />
        <path d="M0 -10 l3 7 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1z" fill="#ffffff" />
      </g>
    </svg>
  );
}

/** Internship certificate mockup. */
export function CertificateCard({ className = '' }: { className?: string }) {
  const img = INTERNSHIP_IMAGES.certificate;
  if (img.src) return <img src={img.src} alt={img.alt} className={`rounded-2xl object-cover shadow-2xl ${className}`} />;
  return (
    <div
      role="img"
      aria-label="Sample internship completion certificate"
      className={`relative overflow-hidden rounded-2xl border border-[#d8c48a]/60 bg-[#fffdf7] p-5 text-center text-[#0a1a3a] shadow-[0_30px_80px_-20px_rgba(10,26,58,0.55)] sm:p-7 ${className}`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-xl border-2 border-double border-[#c9a94b]/70" />
      <div className="relative">
        <div className="flex items-center justify-center gap-2">
          <img src="./logo.png" alt="" className="h-6 w-6" />
          <span className="font-display text-sm font-extrabold" style={{ fontStretch: '125%' }}>Pay<span className="text-brand-blue">&amp;</span>Serve</span>
        </div>
        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9b7d2c]">Certificate of</p>
        <p className="font-display text-xl font-black uppercase sm:text-2xl" style={{ fontStretch: '120%' }}>Internship Completion</p>
        <p className="mt-3 text-[11px] text-[#5e7eb5]">This is to certify that</p>
        <p className="mt-1 font-serif text-xl italic sm:text-2xl">Your Name</p>
        <div className="mx-auto mt-1 h-px w-40 bg-[#c9a94b]/70" />
        <p className="mx-auto mt-3 max-w-[260px] text-[11px] leading-relaxed text-[#3b5a92]">
          has successfully completed an internship with the Pay&amp;Serve team, gaining hands-on corporate office experience.
        </p>
        <div className="mt-5 flex items-end justify-between px-2 text-[9px] text-[#5e7eb5]">
          <span className="w-20 border-t border-[#94add6] pt-1">HR Manager</span>
          <span className="relative -mb-1 grid h-14 w-14 place-items-center rounded-full bg-linear-to-br from-[#e9c86b] to-[#b8902f] text-white shadow-md">
            <span className="absolute inset-1 rounded-full border border-dashed border-white/70" />
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true"><path d="M12 2l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 15.6 6.6 18.5l1.2-6L3.3 8.3l6.1-.7z" /></svg>
          </span>
          <span className="w-20 border-t border-[#94add6] pt-1">Director</span>
        </div>
      </div>
      <span aria-hidden="true" className="emblem-shine" />
    </div>
  );
}

const SCENES: Record<Exclude<Scene, 'certificate'>, ComponentType> = { office: Office, team: Team, mentor: Mentor };

/** A picture for the internship section: the configured photo, or a built-in illustration. */
export function InternshipPhoto({ scene, className = '' }: { scene: Exclude<Scene, 'certificate'>; className?: string }) {
  const img = INTERNSHIP_IMAGES[scene];
  const Art = SCENES[scene];
  return (
    <div className={`group relative overflow-hidden rounded-2xl bg-navy-100 ${className}`}>
      {img.src ? (
        <img src={img.src} alt={img.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : (
        <div role="img" aria-label={img.alt} className="h-full w-full transition-transform duration-700 group-hover:scale-105">
          <Art />
        </div>
      )}
    </div>
  );
}
