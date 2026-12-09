const base = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const Camera = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base}>
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.6-2.2h5.8L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
    <circle cx="12" cy="13" r="3.6" />
  </svg>
);

export const Board = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base}>
    <rect x="3.5" y="4" width="17" height="13" rx="1.5" />
    <path d="M7 8h6M7 11h8M7 14h5M9 21l3-4 3 4" />
  </svg>
);

export const Photos = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base}>
    <rect x="3.5" y="5" width="17" height="14" rx="2" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="m4 17 5-4.5 3.5 3 2.5-2 5 3.5" />
  </svg>
);

export const Bowl = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base}>
    <path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0zM9 20h6" />
    <path d="M9 8c0-1.5 1.2-1.6 1.2-3M13.5 8c0-1.5 1.2-1.6 1.2-3" />
  </svg>
);

export const Speaker = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </svg>
);

export const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} width="20" height="20">
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const Close = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} width="22" height="22">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

/** A dried Sichuan chilli, drawn once and reused for the heat scale. */
export const Chilli = ({ off }: { off?: boolean }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" className={off ? "off" : undefined}>
    <path d="M20.5 6.5c1.6-.6 3.2-.2 4 1.1" fill="none" stroke="#2f6b2a" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M19.8 8.2c3.4.3 4.6 3.2 3.1 6.6-2.6 6-9.6 11.6-16.3 12.3-1.3.1-1.6-1-.5-1.6 5.6-3 9.9-8 11.1-13.4.4-2 1.1-4.1 2.6-3.9z" fill="#d42a1b" />
    <path d="M18.6 11.4c-.9 4.2-3.6 8.2-7.4 11" fill="none" stroke="#ff8a75" strokeWidth="1.3" strokeLinecap="round" opacity=".8" />
  </svg>
);

export const HeatScale = ({ level }: { level: number }) => (
  <span className="chili" role="img" aria-label={`Spice ${level} of 3`}>
    {[1, 2, 3].map((i) => <Chilli key={i} off={i > level} />)}
  </span>
);
