import { MathUtils } from "three";

export const gameSeconds = 13;
export const gameReveal = (time: number) => MathUtils.smoothstep(time, 2, 3.3);
const lanes = [0, -1, 0, 1, 0];

// The breath, D-pad and ship share the reel clock so seeking stays deterministic.
export function GameDemo({
  time,
  reduced,
}: {
  time: number;
  reduced: boolean;
}) {
  const clock = reduced ? 1.15 : MathUtils.clamp(time - 3.5, 0, 8);
  const step = Math.min(3, Math.floor(clock / 2));
  const t = clock - step * 2;
  const direction = lanes[step + 1] - lanes[step];
  const sip = direction < 0;
  const color = sip ? "#74edff" : "#ffbc70";
  const active = (time >= 3.5 || reduced) && t < 1.5;
  const pressed = active && t >= 0.24;
  const progress = MathUtils.smoothstep(t, 0.3, 1.22);
  const x = 516 + 85 * (lanes[step] + direction * progress);
  const starX = 516 + 85 * lanes[step + 1];
  const collected = t >= 1.36;
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 720 540"
      style={{
        position: "absolute",
        inset: 0,
        opacity: gameReveal(time) * (1 - MathUtils.smoothstep(time, 12.38, 13)),
      }}
      role="img"
      aria-label="Example Xbox mapping. A sip presses left on the D-pad and a puff presses right to steer a spaceship."
      fontFamily="system-ui"
      fontSize="24"
      fill="#edfaff"
      textAnchor="middle"
    >
      <defs>
        <linearGradient id="gameSky" x2="0" y2="1">
          <stop stopColor="#070e26" />
          <stop offset="1" stopColor="#203963" />
        </linearGradient>
        <linearGradient id="pad" x2=".2" y2="1">
          <stop stopColor="#527193" />
          <stop offset="1" stopColor="#17283c" />
        </linearGradient>
      </defs>
      <text x="360" y="41" fontWeight="600">
        Xbox · Example mapping
      </text>
      <path
        d="M55 326V280Q55 265 79 250V226C13 164 48 101 100 111Q145 113 145 163L158 186L147 191L150 202L146 209L149 218Q149 243 119 234V252Q171 265 171 326"
        fill="#264862"
        stroke="#97bfd8"
        strokeWidth="3"
      />
      <path
        d="M117 161q10 6 18 -2M129 209h19"
        fill="none"
        stroke="#bedcf0"
        strokeWidth="3"
      />
      <path
        d="M101 281V232Q101 209 129 209H212"
        stroke="#092037"
        fill="none"
        strokeWidth="12"
        strokeLinecap="round"
      />
      {active && (
        <path
          d="M101 281V232Q101 209 129 209H212"
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeDasharray="6 16"
          strokeDashoffset={-direction * t * 125}
          strokeLinecap="round"
        />
      )}
      <text x="188" y="94" fontWeight="600" fill={active ? color : "#b8c9da"}>
        {active ? (sip ? "Sip · Inhale" : "Puff · Exhale") : "Neutral"}
      </text>
      <path
        d="M260 244V316Q260 336 240 336H201V383"
        fill="none"
        stroke={pressed ? color : "#7190a9"}
        strokeWidth="4"
        strokeDasharray="6 6"
        strokeDashoffset={pressed ? -t * 75 : 0}
      />
      <g transform="translate(194 429)">
        <path
          d="M-98 -19Q-88 -66 -48 -55H48Q88 -66 98 -19L115 42Q119 90 78 62L44 28H-44L-78 62Q-119 90 -115 42Z"
          fill="url(#pad)"
          stroke="#95b6cf"
          strokeWidth="3"
        />
        <path
          d="M-70 -17H-53V-34H-34V-17H-17V2H-34V19H-53V2H-70Z"
          fill="#071426"
        />
        <path
          d="M-55 -15L-67 -7L-55 0Z"
          fill={pressed && sip ? color : "#526a84"}
        />
        <path
          d="M-32 -15L-20 -7L-32 0Z"
          fill={pressed && !sip ? color : "#526a84"}
        />
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            cx={54 + Math.sin((i * Math.PI) / 2) * 19}
            cy={-10 + Math.cos((i * Math.PI) / 2) * 19}
            r="8"
            fill={["#71dd9a", "#e97c75", "#facb70", "#70c8ff"][i]}
          />
        ))}
        <circle cy="-26" r="9" fill="#b2cfda" />
      </g>
      <rect
        x="354"
        y="70"
        width="324"
        height="361"
        rx="22"
        fill="url(#gameSky)"
        stroke="#7297b5"
        strokeWidth="4"
      />
      {Array.from({ length: 47 }, (_, i) => (
        <circle
          key={i}
          cx={367 + ((i * 137) % 298)}
          cy={90 + ((i * 73 + clock * 55) % 322)}
          r={1 + (i % 3) * 0.5}
          fill="#a3d7fa"
          opacity=".65"
        />
      ))}
      <path
        d="M474 127V407M558 127V407"
        stroke="#6c99cb"
        opacity=".45"
        strokeDasharray="6 12"
      />
      <text x="516" y="111" fontSize="22" fill="#ffdc8b">
        Stars · {step + Number(collected)} / 4
      </text>
      {clock < 8 && !collected && (
        <path
          transform={`translate(${starX} ${138 + 140 * t})`}
          d="M0 -19L6 -6 20 -5 10 5 13 19 0 12 -13 19 -10 5 -20 -5 -6 -6Z"
          fill="#ffcb58"
          stroke="#ffedb0"
          strokeWidth="2"
        />
      )}
      {collected && (
        <circle
          cx={starX}
          cy="332"
          r={24 + (t - 1.36) * 68}
          stroke="#ffdd71"
          opacity={Math.max(0, 1 - (t - 1.36) * 2)}
          fill="none"
          strokeWidth="4"
        />
      )}
      <g
        transform={`translate(${x} 342) rotate(${direction * Math.sin(progress * Math.PI) * 15})`}
      >
        <path d="M-12 16L0 49 12 16" fill="#51deff" />
        <path
          d="M0 -35L32 23 0 13 -32 23Z"
          fill="#c6dbf1"
          stroke="#f9ffff"
          strokeWidth="3"
        />
        <path d="M0 -27L12 19H-12Z" fill="#4788cc" />
        <ellipse cy="-5" rx="6" ry="11" fill="#102449" />
      </g>
      <text
        x="516"
        y="489"
        fontWeight="600"
        fontSize="28"
        fill={pressed ? color : "#c4d7e9"}
      >
        {pressed
          ? sip
            ? "← Move left"
            : "Move right →"
          : clock === 8
            ? "4 stars collected"
            : "Hold position"}
      </text>
    </svg>
  );
}
