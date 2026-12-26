import { MathUtils } from "three";

export const separatorSeconds = 12;
const ease = MathUtils.smoothstep;
export const sectionReveal = (time: number) => ease(time, 2.3, 3.1);

// Illustrative particle paths, deterministic so pause and scrubbing preserve
// the iron already collected on the lining. Counts do not represent ore grade.
const grains = Array.from({ length: 216 }, (_, i) => {
  const random = (k: number) => (((i + 1) * k) % 223) / 223;
  return {
    iron: i % 5 === 0,
    side: random(83) < 0.5 ? -1 : 1,
    start: 2.85 + i * 0.03,
    speed: 1.65 + 0.48 * random(43),
    offset: random(61),
    size: 3 + random(73) * 2,
    capture: 156 + random(101) * 154,
  };
});
const radius = (y: number) => Math.max(16, 127 - 0.5 * (y - 115));
function grainPath(time: number, grain: (typeof grains)[number]) {
  const { iron, side, start, speed, offset, size, capture } = grain;
  const t = (time - start) / speed;
  if (t < 0) return null;
  const fall = 54 + 123 * t + 303 * t * t;
  const y = iron
    ? Math.min(capture, fall)
    : Math.min(fall, 497 - 35 * (1 - offset) * ((start - 2.85) / 6.45));
  const wall = radius(y) - size - 3;
  const spread = Math.min(85 * offset, wall * (0.1 + 0.86 * offset));
  const x = iron
    ? MathUtils.lerp(spread, wall - offset * 7, ease(y, capture - 62, capture))
    : spread + ease(y, 416, 465) * offset * 58;
  return (
    <path
      key={start}
      transform={`translate(${360 + side * x} ${y}) rotate(${y * side + offset * 310}) scale(${size})`}
      d="M-1 -.45L-.15 -1 1 -.35 .7 .83 -.7 1Z"
      fill={iron ? "#ff9545" : "#849ab0"}
      stroke={iron ? "#ffda96" : "#d4e4f6"}
      strokeWidth=".23"
    />
  );
}

export function SeparatorSection({ time }: { time: number }) {
  return (
    <svg
      style={{ position: "absolute", inset: 0, opacity: sectionReveal(time) }}
      width="100%"
      height="100%"
      viewBox="0 0 720 540"
      textAnchor="middle"
      fontFamily="system-ui"
      fontSize="23"
      fill="#eef8ff"
      role="img"
      aria-label="Magnetic separator cross-section. Orange iron particles stick to the magnet-lined walls while graphite exits below."
    >
      <defs>
        <linearGradient id="bore">
          <stop stopColor="#294560" />
          <stop offset=".48" stopColor="#071522" />
          <stop offset="1" stopColor="#294560" />
        </linearGradient>
        <linearGradient id="magnet" x2="0" y2="1">
          <stop stopColor="#ccfcff" />
          <stop offset=".4" stopColor="#52d6f7" />
          <stop offset="1" stopColor="#2079ad" />
        </linearGradient>
      </defs>
      <text x="360" y="34" fontWeight="600">
        Crushed graphitic ore
      </text>
      <path d="M233 115H487L376 337V410H344V337Z" fill="url(#bore)" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(360 115) scale(${side} 1)`}>
          <path
            d="M129 0L16 226V295"
            stroke="#bfd0e0"
            strokeWidth="8"
            fill="none"
          />
          {Array.from({ length: 7 }, (_, i) => (
            <g
              key={i}
              transform={`translate(${130 - i * 15.5} ${8 + i * 31}) rotate(26.565)`}
            >
              <rect width="17" height="30" rx="3" fill="url(#magnet)" />
              <path
                d="M-6 1Q-34 15 -6 29"
                stroke="#68e2ff"
                opacity=".38"
                fill="none"
                strokeDasharray="3 3"
              />
            </g>
          ))}
        </g>
      ))}
      <path
        d="M226 115H494M338 410H382"
        stroke="#dfedfa"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M272 465L281 502H439L448 465"
        stroke="#87aac5"
        strokeWidth="5"
        fill="#142839"
      />
      {grains.map((grain) => grainPath(time, grain))}
      <g strokeWidth="2" fill="none">
        <path d="M139 257H206L257 200" stroke="#72e2fa" />
        <circle cx="257" cy="200" r="4" fill="#72e2fa" />
        <path d="M559 290H505L411 245" stroke="#ffa75b" />
        <circle cx="411" cy="245" r="4" fill="#ffa75b" />
        <path d="M469 462H517L545 434" stroke="#c6dced" />
      </g>
      <g fill="#8eeaff">
        <text x="139" y="215">
          Neodymium
        </text>
        <text x="139" y="242">
          magnets
        </text>
      </g>
      <g fill="#ffb46b">
        <text x="563" y="249">
          Captured
        </text>
        <text x="563" y="276">
          iron
        </text>
      </g>
      <text x="561" y="394">
        Purer
      </text>
      <text x="561" y="421">
        graphite
      </text>
    </svg>
  );
}
