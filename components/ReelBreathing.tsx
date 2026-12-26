import { MathUtils } from "three";

export const breathSeconds = 26;
export const breathStart = 14.1;
export const demoWidth = 720,
  demoHeight = 540;
export const breathReveal = (t: number) =>
  MathUtils.smoothstep(t, breathStart, 15.2);

// Illustrative display values only. The summary is sample copy, not an
// estimate computed from a patient or from the synthetic sensor waveforms.
export function BreathingDemo({ time }: { time: number }) {
  const elapsed = MathUtils.clamp(time - 15.2, 0, 8);
  const done = elapsed >= 8;
  const phase = (elapsed * Math.PI) / 2;
  const flow = Math.sin(phase);
  const expansion = (1 - Math.cos(phase)) / 2;
  const exhale = Math.max(0, -flow);
  const pressure = flow * Math.abs(flow);
  const rows = [
    ["Pressure 1", (101325 - 35 * pressure).toFixed(0) + " Pa"],
    ["Pressure 2", (101325 - 94 * pressure).toFixed(0) + " Pa"],
    ["O₂", (20.9 - 4.4 * exhale).toFixed(1) + " %"],
    ["CO₂", (0.04 + 4 * exhale).toFixed(2) + " %"],
    ["Pulse", Math.round(77 + 3 * expansion) + " bpm"],
    ["SpO₂", Math.round(98 - expansion) + " %"],
  ];
  const trace = Array.from({ length: 97 }, (_, i) => {
    const t = Math.max(0, elapsed - 4 + i / 24);
    return (
      (i ? "L" : "M") +
      (420 + i * 2.4) +
      " " +
      (166 - 32 * Math.sin((t * Math.PI) / 2))
    );
  }).join(" ");
  const color = flow >= 0 ? "#66e7ed" : "#ffc17d";
  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${demoWidth} ${demoHeight}`}
      style={{
        position: "absolute",
        inset: 0,
        opacity:
          breathReveal(time) * (1 - MathUtils.smoothstep(time, 25.38, 26)),
      }}
      fontFamily="system-ui"
      fontSize="22"
      fill="#f2faff"
      role="img"
      aria-label="Illustrative patient breathing through AeroCardia with simulated readings and sample results."
    >
      <defs>
        <linearGradient id="patient" x2="1" y2="1">
          <stop stopColor="#376284" />
          <stop offset="1" stopColor="#142d46" />
        </linearGradient>
        <linearGradient id="phone" x2="0" y2="1">
          <stop stopColor="#12364e" />
          <stop offset="1" stopColor="#061421" />
        </linearGradient>
      </defs>
      <g stroke="#94c6e0" strokeWidth="3" fill="url(#patient)">
        <path
          d={`M62 461V351Q62 315 110 295L111 251C103 219 64 193 72 134C84 49 193 65 202 130L201 153L219 180Q220 187 205 187L209 202L204 208L208 216L202 222Q212 252 183 251L157 248V289Q${235 + 17 * expansion} 318 ${230 + 17 * expansion} 461`}
        />
      </g>
      <path
        d="M173 150q11 7 20 -1M174 138q9 -6 19 -1M205 208h-17"
        stroke="#b9dbeb"
        strokeWidth="3"
        fill="none"
      />
      <g transform={`translate(144 360) scale(${0.91 + 0.13 * expansion})`}>
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path
              d="M8 -36Q26 -66 43 -34Q68 6 62 47Q59 68 40 59L13 50Q3 48 5 22Z"
              fill="#3e93ad"
              stroke="#88ecf3"
              strokeWidth="2"
            />
            <path
              d="M0 -24L28 4L42 35M28 4L45 -4"
              fill="none"
              stroke="#b9ecf9"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
      <path
        d="M144 340V233Q144 208 174 208H341"
        fill="none"
        stroke="#072035"
        strokeWidth="13"
        strokeLinecap="round"
        opacity=".7"
      />
      <path
        d="M144 340V233Q144 208 174 208H341"
        fill="none"
        stroke={color}
        strokeWidth="7"
        strokeDasharray="6 18"
        strokeDashoffset={expansion * 216}
        strokeLinecap="round"
        opacity={done ? 0 : 0.45 + 0.55 * Math.abs(flow)}
      />
      <text
        x="194"
        y="505"
        textAnchor="middle"
        fill={done ? "#a4d7e8" : color}
        fontSize="26"
      >
        {done ? "Test complete" : flow >= 0 ? "Inhale" : "Exhale"}
      </text>
      <rect
        x="392"
        y="18"
        width="286"
        height="504"
        rx="38"
        stroke="#8babbf"
        strokeWidth="4"
        fill="url(#phone)"
      />
      <rect x="497" y="30" width="76" height="9" rx="5" fill="#04111c" />
      <text x="535" y="78" textAnchor="middle" fontWeight="600">
        AeroCardia
      </text>
      <text
        x="535"
        y="110"
        textAnchor="middle"
        fill="#ffce8c"
        fontSize="20"
        letterSpacing="2"
      >
        SIMULATED DATA
      </text>
      {done ? (
        <g textAnchor="middle">
          <circle cx="535" cy="179" r="31" fill="#164955" />
          <path
            d="M520 179l11 11 20 -24"
            stroke="#69ebd9"
            fill="none"
            strokeWidth="5"
          />
          <text x="535" y="251" fontSize="27">
            Sample results
          </text>
          <text x="535" y="307" fill="#b0ccdf">
            Volume flow
          </text>
          <text x="535" y="355" fontSize="42" fill="#75e8ee">
            3.00 L/s
          </text>
          <text x="535" y="408" fill="#b0ccdf">
            RER
          </text>
          <text x="535" y="456" fontSize="42" fill="#75e8ee">
            2.4
          </text>
        </g>
      ) : (
        <g style={{ fontVariantNumeric: "tabular-nums" }}>
          <path d="M420 166H650" stroke="#577386" strokeDasharray="4 6" />
          <path d={trace} fill="none" stroke={color} strokeWidth="4" />
          {rows.map(([name, value], i) => (
            <g key={name} transform={`translate(0 ${242 + i * 46})`}>
              <text x="412" fill="#bed6e5">
                {name}
              </text>
              <text x="658" textAnchor="end">
                {value}
              </text>
              <path d="M412 13H658" stroke="#244058" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
