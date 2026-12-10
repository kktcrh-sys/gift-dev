import React from 'react'

/** Joyful illustration shown in the hero until real photos are added. */
export const HeroArt: React.FC = () => (
  <svg
    viewBox="0 0 640 400"
    role="img"
    aria-label="Illustration of gift boxes with a marigold garland and a diya"
    className="absolute inset-0 size-full"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient id="hero-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff0d0" />
        <stop offset="1" stopColor="#fbd5c0" />
      </linearGradient>
      <radialGradient id="hero-glow" cx="0.5" cy="0.55" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="640" height="400" fill="url(#hero-bg)" />
    <ellipse cx="320" cy="220" rx="250" ry="170" fill="url(#hero-glow)" />

    {/* marigold garland */}
    <path d="M-10 40 Q160 110 320 50 T650 40" fill="none" stroke="#8a4f00" strokeWidth="2" opacity="0.5" />
    {Array.from({ length: 15 }).map((_, i) => {
      const x = 10 + i * 44
      const y = 55 + Math.sin((i / 14) * Math.PI * 2) * 22 + (i % 2) * 4
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={13} fill={i % 3 === 1 ? '#c8452c' : '#f2a93b'} />
          <circle cx={x} cy={y} r={7} fill={i % 3 === 1 ? '#e2765f' : '#ffd37a'} />
        </g>
      )
    })}

    {/* ground shadow */}
    <ellipse cx="320" cy="338" rx="200" ry="14" fill="#8a4f00" opacity="0.18" />

    {/* small marigold box */}
    <rect x="96" y="262" width="96" height="76" rx="10" fill="#f2a93b" />
    <rect x="86" y="246" width="116" height="26" rx="8" fill="#f7bd5d" />
    <rect x="132" y="246" width="24" height="92" fill="#4a2318" opacity="0.85" />

    {/* small blush box */}
    <rect x="452" y="258" width="100" height="80" rx="10" fill="#e58d7a" />
    <rect x="442" y="242" width="120" height="26" rx="8" fill="#ef9e8b" />
    <rect x="490" y="242" width="24" height="96" fill="#fff6e8" />

    {/* main coral gift box */}
    <rect x="226" y="176" width="188" height="162" rx="14" fill="#c8452c" />
    <rect x="212" y="146" width="216" height="46" rx="12" fill="#d9553a" />
    <rect x="304" y="146" width="32" height="192" fill="#ffe7b8" />
    <ellipse cx="288" cy="132" rx="38" ry="22" fill="#ffe7b8" stroke="#f2a93b" strokeWidth="3" transform="rotate(-18 288 132)" />
    <ellipse cx="352" cy="132" rx="38" ry="22" fill="#ffe7b8" stroke="#f2a93b" strokeWidth="3" transform="rotate(18 352 132)" />
    <circle cx="320" cy="138" r="14" fill="#f2a93b" />

    {/* diya */}
    <path d="M572 336 q33 -6 58 0 q-7 20 -29 20 q-22 0 -29 -20z" fill="#b9772b" />
    <path d="M601 330 q9 -18 0 -34 q19 12 11 34z" fill="#ffd23f" />
    <path d="M603 330 q4 -10 0 -19 q9 7 5 19z" fill="#f2a93b" />

    {/* sparkles */}
    {[
      [150, 150, 1],
      [500, 160, 1.2],
      [600, 250, 0.8],
      [50, 250, 0.8],
      [330, 90, 0.9],
    ].map(([x, y, s], i) => (
      <path
        key={i}
        d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z"
        fill="#c8452c"
        opacity="0.7"
        transform={`translate(${x} ${y}) scale(${s})`}
      />
    ))}
  </svg>
)
