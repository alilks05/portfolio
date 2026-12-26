import { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { Group, MathUtils, Vector3 } from "three";

export const hubSeconds = 12;
const ease = MathUtils.smoothstep;
const reveal = (t: number) => ease(t, 2, 3.6);
const exit = (t: number) => 1 - ease(t, hubSeconds - 0.65, hubSeconds);
const width = 720,
  height = 520,
  spacing = 140;

// Match the SVG's centred viewBox at the CAD plane.
export function HubPods({
  root,
  center,
  extent,
  time,
}: {
  root: Group;
  center: Vector3;
  extent: number;
  time: number;
}) {
  const twin = useMemo(() => root.clone(true), [root]);
  const viewport = useThree((s) => s.viewport);
  const unit = Math.min(viewport.width / width, viewport.height / height);
  const progress = reveal(time);
  const size = MathUtils.lerp(
    Math.min(viewport.width, viewport.height) * 0.72,
    135 * unit,
    progress,
  );
  const yaw = MathUtils.lerp(-1.2 + 0.86 * time, 0.34, progress);
  return (
    <group scale={exit(time) * ease(time, 0, 0.65)}>
      {[root, twin].map((pod, i) => (
        <group
          key={pod.uuid}
          visible={!i || progress > 0}
          position-x={(i ? 1 : -1) * spacing * unit * progress}
          rotation={[0.08, i ? -yaw : yaw, 0]}
          scale={(size / extent) * (i ? progress : 1)}
        >
          <group rotation={[Math.PI / 2, Math.PI / 2, 0]}>
            <group position={center}>
              <primitive object={pod} />
            </group>
          </group>
        </group>
      ))}
    </group>
  );
}

// Each packet follows a local cable, crosses the wall by radio, then
// continues over the other local cable. Timing is illustrative.
export function HubHome({ time, reduced }: { time: number; reduced: boolean }) {
  const phase = Math.max(0, time - 3.6) % 4;
  const forward = phase < 2;
  const fraction = Math.min(1, (phase % 2) / 1.8);
  const p = forward ? fraction : 1 - fraction;
  const color = forward ? "#78f5ff" : "#ffce77";
  const radio = p >= 0.25 && p <= 0.75;
  const x =
    p < 0.25
      ? 164 + 56 * p * 4
      : p > 0.75
        ? 500 + 56 * (p - 0.75) * 4
        : 220 + 280 * (p - 0.25) * 2;
  const y = radio ? 195 : 350;
  return (
    <svg
      style={{
        position: "absolute",
        inset: 0,
        opacity: reveal(time) * exit(time),
      }}
      width="100%"
      height="100%"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Two JetsonHub pods relay M1/M2 data in both directions over LoRa through the exterior wall of a home."
      fontFamily="system-ui"
      textAnchor="middle"
    >
      <defs>
        <linearGradient id="room" x2="0" y2="1">
          <stop stopColor="#34546d" />
          <stop offset="1" stopColor="#162b40" />
        </linearGradient>
        <linearGradient id="case">
          <stop stopColor="#ecf6fb" />
          <stop offset="1" stopColor="#94b0c2" />
        </linearGradient>
      </defs>
      <path
        d="M360 122L527 28 694 122V426H360Z"
        fill="url(#room)"
        stroke="#64879d"
        strokeWidth="3"
      />
      <path
        d="M327 135L527 20 720 131M360 118V426"
        stroke="#a4bdcc"
        strokeWidth="12"
        fill="none"
      />
      <path d="M360 425H710" stroke="#93acbd" strokeWidth="14" />
      <path d="M30 425H354" stroke="#436d76" strokeWidth="5" />
      <path
        d="M45 420L23 362 56 391 42 339 84 418M271 420L250 391 288 399 309 355 309 393 337 382 326 420"
        fill="#346965"
      />
      <g fill="#f1f9ff" fontWeight="600" fontSize="25">
        <text x="148" y="116">
          Outdoors
        </text>
        <text x="531" y="116">
          Indoors
        </text>
      </g>
      <g stroke="#9eb9cd" strokeWidth="3" fill="none">
        <path d="M599 238V166H681M629 238V196H681" />
      </g>
      <rect x="49" y="302" width="119" height="102" rx="7" fill="url(#case)" />
      <path d="M60 412H160" stroke="#829cad" strokeWidth="12" />
      <g transform="translate(104 352)">
        <circle r="43" fill="#172c40" stroke="#708da1" strokeWidth="4" />
        <g transform={`rotate(${reduced ? 0 : time * 110})`}>
          {[0, 90, 180, 270].map((a) => (
            <path
              key={a}
              transform={`rotate(${a})`}
              fill="#7796aa"
              d="M-4 0 Q-32 -29 0 -38 Q15 -35 4 0Z"
            />
          ))}
        </g>
        <circle r="9" fill="#bcccd6" />
        {[17, 26, 35].map((r) => (
          <circle key={r} r={r} stroke="#253e50" fill="none" strokeWidth="2" />
        ))}
      </g>
      <rect x="554" y="235" width="111" height="182" rx="6" fill="url(#case)" />
      <path d="M555 323H664" stroke="#50687e" strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M572 ${255 + 9 * i}h74`}
          stroke="#527186"
          strokeWidth="4"
        />
      ))}
      <rect x="577" y="341" width="46" height="16" rx="3" fill="#233b4c" />
      <circle cx="586" cy="349" r="4" fill="#87edbf" />
      <path
        d="M168 350H220V300M554 350H500V300"
        stroke="#ecf3ff"
        strokeWidth="5"
        fill="none"
      />
      <g fill="#eff9ff" fontSize="23">
        <text x="217" y="383">
          M1/M2
        </text>
        <text x="503" y="383">
          M1/M2
        </text>
        <text x="135" y="470">
          Outdoor unit
        </text>
        <text x="586" y="470">
          Indoor unit
        </text>
      </g>
      <rect
        x="260"
        y="144"
        width="200"
        height="99"
        rx="18"
        fill="#061927"
        stroke="#547991"
      />
      <text x="360" y="179" fill="#fff" fontSize="27" fontWeight="600">
        LoRa
      </text>
      <path
        d="M220 195H500"
        stroke={color}
        strokeWidth="3"
        strokeDasharray="6 7"
      />
      <path
        d="M306 219H414M319 210L306 219 319 228M401 210L414 219 401 228"
        stroke={color}
        strokeWidth="3"
        fill="none"
      />
      {!reduced && time > 3.6 && fraction < 1 && (
        <g fill={color}>
          <circle cx={x} cy={y} r="16" opacity=".25" />
          <circle cx={x} cy={y} r="8" stroke="white" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
