// Simplified marks for the stack, drawn as inline SVG so they stay crisp and need no assets.
// To use the official artwork instead, replace a case below with an <img src="/logos/x.svg" />.

function Claude() {
  const rays = Array.from({ length: 14 }, (_, i) => {
    const a = (i * (360 / 14) * Math.PI) / 180
    const r1 = 3.2
    const r2 = i % 2 === 0 ? 10.5 : 8.2
    return (
      <line
        key={i}
        x1={12 + Math.cos(a) * r1}
        y1={12 + Math.sin(a) * r1}
        x2={12 + Math.cos(a) * r2}
        y2={12 + Math.sin(a) * r2}
      />
    )
  })
  return (
    <g stroke="#D97757" strokeWidth="2.4" strokeLinecap="round">
      <circle cx="12" cy="12" r="2.2" fill="#D97757" />
      {rays}
    </g>
  )
}

const marks = {
  mongodb: (
    <>
      <path
        d="M12.2 1.5c.4 1.7 1.4 3.1 2.6 4.6 2.5 3 3.4 5.6 3.1 8.6-.3 3.2-2.2 5.2-4.4 6.4l-.1 2.4h-1.2l-.1-2.4c-2.3-1.2-4.2-3.2-4.5-6.4-.3-3 .7-5.7 3.1-8.6 1.2-1.5 1.2-2.9 1.5-4.6z"
        fill="#47A248"
      />
      <path d="M12 8v13" stroke="#07070A" strokeWidth=".8" opacity=".45" />
    </>
  ),
  express: (
    <g fill="none" stroke="#F1F5F9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.85" />
      <path d="M10.2 11.8H5.8c0-2.2 1.5-3.3 3.2-3.3 2 0 3.2 1.3 3.2 3.1 0 2.2-1.4 3.7-3.4 3.7-1.8 0-3-1.1-3.2-2.3" />
      <path d="M10.2 9.2l6 6" />
      <path d="M16.2 9.2l-5.8 5.8" />
    </g>
  ),
  react: (
    <>
      <g fill="none" stroke="#61DAFB" strokeWidth="1.1">
        <ellipse cx="12" cy="12" rx="10" ry="4" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
      </g>
      <circle cx="12" cy="12" r="1.9" fill="#61DAFB" />
    </>
  ),
  node: (
    <g>
      {/* 3D Isometric Node.js Hexagon */}
      <polygon points="12,2.5 19.8,7.0 12,11.5 4.2,7.0" fill="#68A063" />
      <polygon points="4.2,7.0 12,11.5 12,20.5 4.2,16.0" fill="#417E38" />
      <polygon points="12,11.5 19.8,7.0 19.8,16.0 12,20.5" fill="#2D5E25" />
      <path
        d="M9.5 16.5V11.2c0-1.4 1.1-2.2 2.5-2.2s2.5.8 2.5 2.2v5.3"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </g>
  ),
  nextjs: (
    <g>
      <circle cx="12" cy="12" r="10.5" fill="#000000" stroke="#FFFFFF" strokeWidth="1.2" />
      <path d="M8.5 7.5v9" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8.5 8l7.8 8.8" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M15.5 7.5v5.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  claude: <Claude />,
}

export default function Logo({ id, size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={`${id} logo`}>
      {marks[id]}
    </svg>
  )
}
