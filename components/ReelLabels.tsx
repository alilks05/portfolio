import { Html } from "@react-three/drei";
import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3, Euler, type Group } from "three";
import styles from "./Reel.module.css";

export type Label = { name: string; label: string; point: Vector3 };

export default function ReelLabels({
  labels,
  center,
  scale,
  base,
  view,
  opacity,
}: {
  labels: Label[];
  center: Vector3;
  scale: number;
  base: Euler;
  view: Euler;
  opacity: number;
}) {
  const {
    camera,
    size: { width, height },
  } = useThree();
  const font = width < 480 ? 9.5 : width < 650 ? 11 : 13;
  const points = labels
    .map(({ point, label, name }) => {
      const v = point
        .clone()
        .add(center)
        .applyEuler(base)
        .applyEuler(view)
        .multiplyScalar(scale)
        .project(camera);
      return {
        name,
        label: width < 480 ? label.replace(/^Leg (\d) · /, "$1 · ") : label,
        x: ((v.x + 1) * width) / 2,
        y: ((1 - v.y) * height) / 2,
      };
    })
    .sort((a, b) => a.x - b.x);
  // Split around the median, then keep each column in vertical order.
  const mid = Math.ceil(points.length / 2);
  return (
    <Html fullscreen pointerEvents="none" zIndexRange={[1, 0]}>
      <svg
        width={width}
        height={height}
        className={styles.labels}
        style={{ opacity }}
      >
        {[points.slice(0, mid), points.slice(mid)].map((side, k) => {
          side.sort((a, b) => a.y - b.y);
          return side.map(({ name, label, x, y }, i) => {
            const row =
              points.length === 1
                ? height * 0.15
                : height * (0.1 + (0.8 * (i + 0.5)) / side.length);
            const w = Math.min(width * 0.32, label.length * font * 0.58 + 14);
            const left = k ? width - w - 3 : 3;
            const end = k ? left : left + w;
            const elbow = k ? Math.max(end - 16, x) : Math.min(end + 16, x);
            return (
              <g key={name}>
                <path
                  d={`M${x},${y} L${elbow},${row} H${end}`}
                  fill="none"
                  stroke="#8ddfff"
                  strokeWidth="1.2"
                />
                <circle cx={x} cy={y} r="3.2" fill="#8de5ff" stroke="#052635" />
                <rect
                  x={left}
                  y={row - font}
                  width={w}
                  height={font * 2}
                  rx="5"
                  fill="#092236"
                  stroke="#397393"
                />
                <text
                  x={left + w / 2}
                  y={row}
                  fontSize={font}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#eafaff"
                >
                  {label}
                </text>
              </g>
            );
          });
        })}
      </svg>
    </Html>
  );
}

// Project both marks after the native clip has moved the beam and ball.
export const beamMidpoint = 0.104962;

export function BeamTracking({
  root,
  opacity,
}: {
  root: Group;
  opacity: number;
}) {
  const {
    size: { width, height },
  } = useThree();
  const target = useRef<SVGGElement>(null),
    tracker = useRef<SVGGElement>(null),
    sight = useRef<SVGLineElement>(null);
  const pivot = root.getObjectByName("Beam_pivot"),
    ball = root.getObjectByName("Ball_carrier");
  const font = width < 480 ? 11 : 14;
  const cameraX = width * 0.24,
    cameraY = height * 0.12;
  useFrame(({ camera }) => {
    if (!pivot || !ball || !tracker.current || !target.current) return;
    // The authored clip starts at the centre of the 200 mm trough.
    const setpoint = pivot
      .localToWorld(new Vector3(beamMidpoint, 0.0278, 0.0082))
      .project(camera);
    const measured = ball.getWorldPosition(new Vector3()).project(camera);
    const x = ((1 + measured.x) * width) / 2,
      y = ((1 - measured.y) * height) / 2;
    tracker.current.setAttribute("transform", `translate(${x} ${y})`);
    target.current.setAttribute(
      "transform",
      `translate(${((1 + setpoint.x) * width) / 2} ${((1 - setpoint.y) * height) / 2})`,
    );
    sight.current?.setAttribute("x2", String(x));
    sight.current?.setAttribute("y2", String(y));
  });
  return (
    <Html fullscreen pointerEvents="none" zIndexRange={[1, 0]}>
      <svg
        width={width}
        height={height}
        className={styles.labels}
        style={{ opacity }}
        fontSize={font}
        fill="#fff"
      >
        <line
          ref={sight}
          x1={cameraX}
          y1={cameraY + 9}
          stroke="#ffe2a3"
          strokeDasharray="4 4"
        />
        <g transform={`translate(${cameraX} ${cameraY})`}>
          <rect
            x="-15"
            y="-9"
            width="30"
            height="18"
            rx="6"
            fill="#0b2336"
            stroke="#ffe2a3"
          />
          <circle r="5" fill="none" stroke="#ffe2a3" strokeWidth="2" />
          <text x="21" y="4">
            C270 camera
          </text>
        </g>
        <g ref={tracker} stroke="white" strokeWidth="2" fill="none">
          <circle r="7" />
          <circle r="2" fill="white" />
        </g>
        <g ref={target} stroke="#66f6ef" strokeWidth="2">
          <path d="M0 -27 V26" strokeDasharray="4 3" />
          <path d="M-6 -32 H6 L0 -24 Z" fill="#66f6ef" />
          <rect
            x="-37"
            y="-56"
            width="74"
            height="23"
            rx="6"
            stroke="none"
            fill="#063541"
          />
          <text y="-40" textAnchor="middle" fill="#97fff8" stroke="none">
            Target
          </text>
        </g>
      </svg>
    </Html>
  );
}
