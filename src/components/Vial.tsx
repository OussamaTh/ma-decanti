/** Flacon décant : les deux repères montrent les contenances 5 ml et 10 ml. */
export default function Vial({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 440" className={className} role="img" aria-label="Flacon décant avec repères 5 ml et 10 ml">
      <defs>
        <clipPath id="vial-body">
          <path d="M84 120h112a24 24 0 0 1 24 24v248a24 24 0 0 1-24 24H84a24 24 0 0 1-24-24V144a24 24 0 0 1 24-24Z" transform="translate(0 0)" />
        </clipPath>
        <linearGradient id="juice" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E3A94A" />
          <stop offset="1" stopColor="#B9761F" />
        </linearGradient>
      </defs>

      {/* bouchon + col */}
      <rect x="104" y="28" width="72" height="48" rx="8" fill="#10201C" />
      <rect x="116" y="76" width="48" height="44" fill="#F8FAF9" stroke="#10201C" strokeWidth="2" />

      {/* corps en verre */}
      <path d="M84 120h112a24 24 0 0 1 24 24v248a24 24 0 0 1-24 24H84a24 24 0 0 1-24-24V144a24 24 0 0 1 24-24Z" fill="#F8FAF9" />
      <g clipPath="url(#vial-body)">
        <g className="vial-liquid">
          <rect x="40" y="170" width="200" height="270" fill="url(#juice)" />
        </g>
        <rect x="76" y="132" width="10" height="240" rx="5" fill="#fff" opacity=".35" />
      </g>
      <path d="M84 120h112a24 24 0 0 1 24 24v248a24 24 0 0 1-24 24H84a24 24 0 0 1-24-24V144a24 24 0 0 1 24-24Z" fill="none" stroke="#10201C" strokeWidth="2" />

      {/* repères */}
      <g stroke="#10201C" strokeWidth="1.5" fill="#10201C" fontFamily="var(--font-sans)" fontSize="15" fontWeight="600">
        <line x1="220" y1="170" x2="250" y2="170" />
        <text x="258" y="175" stroke="none">10 ml</text>
        <line x1="220" y1="290" x2="250" y2="290" />
        <text x="258" y="295" stroke="none">5 ml</text>
      </g>
    </svg>
  );
}
