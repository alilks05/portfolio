"use client";

import {
  Component,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useCallback,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import {
  AnimationMixer,
  Box3,
  Group,
  MathUtils,
  Vector3,
  Euler,
  Mesh,
  Material,
} from "three";
import { projects } from "./showcase";
import { assemblies, assemblyMoves } from "./assemblyParts";
import { Handoff, launcherRig, VexPickup } from "./ReelAction";
import ReelLabels, { BeamTracking, beamMidpoint } from "./ReelLabels";
import { HubPods, HubHome, hubSeconds } from "./ReelHub";
import {
  SeparatorSection,
  sectionReveal,
  separatorSeconds,
} from "./ReelSeparator";
import {
  BreathingDemo,
  breathSeconds,
  breathStart,
  breathReveal,
  demoWidth,
  demoHeight,
} from "./ReelBreathing";
import { GameDemo, gameReveal, gameSeconds } from "./ReelGame";
import styles from "./Reel.module.css";

const captions: Record<string, string> = {
  "jetson-rivian":
    "Packaging tools and storage for a Rivian R1T service fleet.",
  "jetson-hub":
    "Each pod connects to its HVAC unit via M1/M2. The pods relay data both ways through the wall over LoRa.",
  "disk-launcher":
    "A pan-and-tilt turret aims the flywheel launcher. Vision tracking is in development.",
  aerocardia:
    "A Venturi flow tube and seven sensors for heart and lung measurements.",
  voltcarbon:
    "Neodymium magnets line the funnel and trap iron from crushed graphitic ore. Purer graphite falls through the outlet.",
  "sip-and-puff":
    "Players with quadriplegia can steer using breath pressure. In this Xbox example, a sip moves left and a puff moves right.",
  vex: "Pickup concept · The cyan gripper illustrates how the robot could lift and carry a mobile goal.",
};
const details: Record<string, { angle: number; targets?: [string, string][] }> =
  {
    "/models/beam_balancer.glb": {
      angle: 0.65,
      targets: [
        [
          "Acrylic_link",
          "The crank and connecting link convert servo rotation into beam tilt.",
        ],
        [
          "Sensor_PCB",
          "The board’s eight phototransistors gave inconsistent readings, so the controller kept using camera feedback.",
        ],
      ],
    },
    "/models/stewart_platform.glb": {
      angle: 0.24,
    },
    "/models/launcher-parts.glb": {
      angle: -0.76,
      targets: [
        [
          "WheelA",
          "Two flywheels transfer rotational energy to the disk. The O-ring interface improves grip.",
        ],
        [
          "Drive",
          "The turret uses servo actuation for aiming and a bearing to support radial loads at the pan joint.",
        ],
      ],
    },
    "/models/aerocardia-parts.glb": {
      angle: 0.65,
    },
  };
const reelAssets: Record<string, string> = {
  "disk-launcher": "/models/launcher-parts.glb",
  aerocardia: "/models/aerocardia-parts.glb",
};
const reelProjects = [
  projects[0],
  ...[
    "jetson-hub",
    "aerocardia",
    "sip-and-puff",
    "disk-launcher",
    "voltcarbon",
    "vex",
    "jetson-rivian",
  ].map((id) => projects.find((p) => p.id === id)!),
];
const shots = [
  {
    id: "beam",
    name: "Ball & beam",
    src: "/models/beam_balancer.glb",
    rotation: [0, 0, 0],
    seconds: 20,
    caption:
      "A Logitech C270 camera tracks the ball. The controller tilts the beam to bring it back to the selected target.",
  },
  ...reelProjects.map((p, i) => ({
    id: p.id,
    name: i === 0 ? "Stewart platform" : p.short,
    src: reelAssets[p.id] ?? p.stageModel ?? p.model,
    rotation: p.rotation,
    seconds:
      i === 0 || p.id === "disk-launcher"
        ? 17
        : p.id === "jetson-hub"
          ? hubSeconds
          : p.id === "voltcarbon"
            ? separatorSeconds
            : p.id === "vex"
              ? 9
              : p.id === "aerocardia"
                ? breathSeconds
                : p.id === "sip-and-puff"
                  ? gameSeconds
                  : 5,
    caption:
      i === 0
        ? "Three linked arms tilt the surface to steer the ball in two dimensions."
        : captions[p.id],
  })),
];
const starts = shots.map((_, i) =>
  shots.slice(0, i).reduce((sum, s) => sum + s.seconds, 0),
);
const duration = starts[starts.length - 1] + shots[shots.length - 1].seconds;
const fade = (x: number, a: number, b: number) => MathUtils.smoothstep(x, a, b);
const clock = (seconds: number) =>
  Math.floor(seconds / 60) +
  ":" +
  String(Math.floor(seconds % 60)).padStart(2, "0");

function sequence(index: number, time: number) {
  const shot = shots[index],
    detail = details[shot.src];
  // Both balancing demonstrations precede the common assembly sequence.
  const u = time - (index < 2 ? 4.2 : 2.2);
  const explode = detail ? fade(u, 0, 1.4) * (1 - fade(u, 10.5, 11.9)) : 0;
  const phase = u < 7.6 ? 0 : 1;
  const focusTime = u - 4.8 - phase * 2.8;
  const focus = detail?.targets
    ? fade(focusTime, 0, 0.65) * (1 - fade(focusTime, 2.12, 2.8))
    : 0;
  const target = detail?.targets?.[phase];
  return {
    detail,
    explode,
    focus,
    target,
    labels:
      fade(u, 1.3, 1.65) *
      (1 - (detail?.targets ? fade(u, 4.5, 4.8) : fade(u, 10.2, 10.5))),
  };
}

function buildModel(scene: Group, src: string) {
  const root = scene.clone(true);
  const parts = assemblies.get(src) ?? [];
  const moves = assemblyMoves(root, parts);
  function pose(amount: number) {
    for (const m of moves)
      m.object.position.copy(m.start).addScaledVector(m.travel, amount);
  }
  function bounds(amount: number) {
    pose(amount);
    root.updateMatrixWorld(true);
    const box = new Box3().setFromObject(root, moves.length > 0);
    const size = box.getSize(new Vector3());
    return {
      center: box.getCenter(new Vector3()),
      extent: Math.max(size.x, size.y, size.z),
    };
  }
  const apart = moves.length ? bounds(1) : null;
  // Exclude child assemblies from their parent's anchor (e.g. ball vs plate).
  const surfaces: { owner: string; material: Material; original: Material }[] =
    [];
  const boxes = moves.map(() => new Box3());
  if (moves.length)
    root.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      for (
        let parent: typeof node.parent = node;
        parent;
        parent = parent.parent
      ) {
        const owner = moves.findIndex((m) => m.object === parent);
        if (owner < 0) continue;
        // Keep highlight opacity local to the reel, away from cached GLTF materials.
        const copy = (original: Material) => {
          const material = original.clone();
          surfaces.push({ owner: parts[owner].name, material, original });
          return material;
        };
        node.material = Array.isArray(node.material)
          ? node.material.map(copy)
          : copy(node.material);
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
        boxes[owner].union(
          node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld),
        );
        break;
      }
    });
  const anchors = parts.map(({ name, label }, i) => ({
    name,
    label:
      src === "/models/beam_balancer.glb" && name === "Sensor_PCB"
        ? "Phototransistor PCB"
        : label,
    point: boxes[i].getCenter(new Vector3()),
  }));
  const rest = bounds(0);
  return {
    root,
    carrier:
      src === "/models/beam_balancer.glb"
        ? root.getObjectByName("Ball_carrier")
        : undefined,
    launch: src === reelAssets["disk-launcher"] ? launcherRig(root) : null,
    pose,
    anchors,
    highlight(target: string | undefined, focus: number) {
      for (const { owner, material, original } of surfaces) {
        const dim = focus > 0 && owner !== target;
        const transparent = dim || original.transparent;
        if (material.transparent !== transparent) {
          material.transparent = transparent;
          material.needsUpdate = true;
        }
        material.depthWrite = !dim && original.depthWrite;
        material.opacity = original.opacity * (dim ? 1 - 0.955 * focus : 1);
      }
    },
    dispose: () => surfaces.forEach(({ material }) => material.dispose()),
    rest,
    apart: apart ?? rest,
    mixer: new AnimationMixer(root),
  };
}

function Shot({
  index,
  time,
  ready,
  reduced,
}: {
  index: number;
  time: number;
  ready: (index: number) => void;
  reduced: boolean;
}) {
  const shot = shots[index];
  const { scene, animations } = useGLTF(shot.src);
  const model = useMemo(() => buildModel(scene, shot.src), [scene, shot.src]);
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const t =
    shot.id === "beam" ? Math.min(time, 16.1) / 17 : time / shot.seconds;
  const { detail, explode, focus, target, labels } = sequence(index, time);
  const anchor = model.anchors.find((a) => a.name === target?.[0]);
  useLayoutEffect(() => {
    ready(index);
    if (shots[index + 1]) useGLTF.preload(shots[index + 1].src);
    return () => {
      model.dispose();
      model.mixer.stopAllAction();
      model.mixer.uncacheRoot(model.root);
    };
  }, [index, model, ready]);
  useLayoutEffect(() => {
    // Blend out of the file's authored clip before separating its actual parts.
    const clip = animations[0];
    if (clip) {
      const action = model.mixer.clipAction(clip);
      if (model.carrier && time < 4.2) {
        model.pose(0);
        // Illustrative damped response. Sample the linked crank and beam
        // together, tilting against the ball’s acceleration to brake it.
        const elapsed = Math.max(0, time - 0.65);
        const phase = elapsed * 4;
        const decay =
          Math.exp(-1.55 * elapsed) * (1 - fade(elapsed, 2.3, 2.75));
        const displacement =
          decay * (Math.cos(phase) + 0.3875 * Math.sin(phase));
        const tilt = decay * (Math.cos(phase) - 0.3875 * Math.sin(phase));
        action.play().setEffectiveWeight(1);
        model.mixer.setTime(
          Math.asin(tilt) / Math.PI + (tilt < 0 ? clip.duration : 0),
        );
        model.carrier.position.setX(beamMidpoint + 0.055 * displacement);
      } else if (time < 4.2) {
        model.pose(0);
        action.play().setEffectiveWeight(1 - fade(time, 3.8, 4.2));
        model.mixer.setTime(time);
      } else {
        action.stop();
        model.pose(explode);
        // Ease back to the CAD layout only as the parts separate.
        if (model.carrier && time < 5.6)
          model.carrier.position.setX(
            MathUtils.lerp(beamMidpoint, model.carrier.position.x, explode),
          );
      }
    } else model.pose(explode);
    model.launch?.(reduced ? 0 : time);
    model.highlight(anchor?.name, focus);
    invalidate();
  }, [model, animations, explode, time, invalidate, focus, anchor, reduced]);
  const viewport = useThree((s) => s.viewport);
  const fit = Math.min(1, aspect);
  if (shot.id === "vex")
    return <VexPickup scene={scene} time={reduced ? 5.7 : time} fit={fit} />;
  const firing = shot.id === "disk-launcher" && !reduced;
  const aim = firing ? fade(time, 14.25, 16.55) : 0;
  const center = model.rest.center
    .clone()
    .lerp(model.apart.center, explode)
    .negate();
  const extent = MathUtils.lerp(model.rest.extent, model.apart.extent, explode);
  if (shot.id === "jetson-hub")
    return (
      <HubPods
        root={model.root}
        center={center}
        extent={extent}
        time={reduced ? 4 : time}
      />
    );
  if (shot.id === "voltcarbon") {
    const reveal = sectionReveal(reduced ? separatorSeconds : time);
    if (reveal === 1) return null;
    return (
      <group
        scale={(2.18 * fit) / extent}
        rotation={[
          MathUtils.lerp(0.45, Math.PI / 2, fade(time, 0, 2.55)),
          0.75 * (1 - fade(time, 0, 2.55)),
          0,
        ]}
      >
        <group position={center}>
          <primitive object={model.root} />
        </group>
      </group>
    );
  }
  const entrance =
    index === 1 || shot.id === "voltcarbon" ? 1 : fade(time, 0, 0.65);
  const exit =
    firing || index === shots.length - 1
      ? 0
      : fade(time, shot.seconds - 0.62, shot.seconds);
  const closeup = detail ? 0 : fade(t, 0.26, 0.53) * (1 - fade(t, 0.58, 0.81));
  const baseZoom = reduced
    ? 1
    : (0.08 + 0.92 * entrance) *
      (1 - 0.96 * exit) *
      (1 + 0.42 * closeup + 0.07 * Math.sin(t * Math.PI));
  const overview = aspect < 1 ? (index < 2 ? 0.66 : 0.79) : 0.84;
  const magnification = anchor?.name === "WheelA" ? 3.7 : 2.4;
  const zoom =
    MathUtils.lerp(baseZoom, overview, explode) *
    (1 + (reduced ? 0 : magnification - 1) * focus);
  if (anchor && !reduced) center.lerp(anchor.point.clone().negate(), focus);
  const yaw = reduced
    ? 0.6
    : detail
      ? 0.24 + 0.25 * Math.sin(t * 6)
      : 0.7 +
        (index % 2 ? 1 : -1) *
          ((t - 0.5) * 2.65 + 1.4 * (entrance - 1) + 1.6 * exit);
  const pitch = reduced ? 0.18 : 0.16 + 0.14 * Math.sin(t * Math.PI * 2);
  const base = new Euler(
    ...(shot.rotation.map(MathUtils.degToRad) as [number, number, number]),
  );
  const view = new Euler(
    MathUtils.lerp(pitch, 0.28, explode),
    MathUtils.lerp(yaw, detail?.angle ?? yaw, explode),
    0,
  );
  view.y = MathUtils.lerp(view.y, Math.PI / 2, aim);
  view.x = MathUtils.lerp(view.x, 0, aim);
  let scale = MathUtils.lerp((zoom * 2.55 * fit) / extent, 10.85, aim);
  const position = new Vector3();
  if (shot.id === "aerocardia" && time >= breathStart) {
    const demo = breathReveal(time);
    const unit = Math.min(
      viewport.width / demoWidth,
      viewport.height / demoHeight,
    );
    position
      .set(273 - demoWidth / 2, demoHeight / 2 - 214, 0)
      .multiplyScalar(unit * demo);
    view.x *= 1 - demo;
    view.y *= 1 - demo;
    scale =
      MathUtils.lerp(scale, (135 * unit) / extent, demo) *
      (1 - fade(time, breathSeconds - 0.62, breathSeconds));
  }
  if (shot.id === "sip-and-puff") {
    const demo = reduced ? 1 : gameReveal(time);
    const unit = Math.min(
      viewport.width / demoWidth,
      viewport.height / demoHeight,
    );
    position
      .set(230 - demoWidth / 2, demoHeight / 2 - 208, 0)
      .multiplyScalar(unit * demo);
    view.x = MathUtils.lerp(view.x, 0.16, demo);
    view.y = MathUtils.lerp(view.y, 1.49, demo);
    base.x *= 1 - demo;
    scale =
      MathUtils.lerp(scale, (160 * unit) / extent, demo) *
      (1 - fade(time, gameSeconds - 0.62, gameSeconds));
  }
  if (shot.id === "beam" && time >= 16.1 && !reduced)
    return (
      <Handoff
        time={time - 16.1}
        fit={fit}
        initialView={view}
        initialScale={scale}
      />
    );
  return (
    <>
      <group rotation={view} scale={scale} position={position}>
        <group rotation={base}>
          <group position={center}>
            <primitive object={model.root} />
          </group>
        </group>
      </group>
      {shot.id === "beam" && time < 4.2 && (
        <BeamTracking
          root={model.root}
          opacity={fade(time, 0.45, 0.8) * (1 - fade(time, 3.9, 4.2))}
        />
      )}
      {(labels > 0 || focus > 0.65) && (
        <ReelLabels
          labels={focus > 0.65 && anchor ? [anchor] : model.anchors}
          center={center}
          scale={scale}
          base={base}
          view={view}
          opacity={Math.max(labels, fade(focus, 0.65, 1))}
        />
      )}
    </>
  );
}

class ShotBoundary extends Component<
  { children: ReactNode; failed: () => void },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.failed();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}

export default function Reel() {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(-1);
  const [failed, setFailed] = useState(-1);
  const [reduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const index = starts.reduce((n, start, i) => (time >= start ? i : n), 0);
  const shot = shots[index],
    local = time - starts[index];
  const ended = time >= duration,
    loading = index !== ready && failed !== index;

  function seek(value: number) {
    setTime(MathUtils.clamp(value, 0, duration));
  }
  const toggle = useCallback(() => {
    if (ended) {
      setTime(0);
      setPlaying(true);
    } else setPlaying((p) => !p);
  }, [ended]);
  useEffect(() => {
    if (!playing || loading || ended) return;
    let id = 0,
      last = performance.now();
    function tick(now: number) {
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!document.hidden) setTime((t) => Math.min(duration, t + delta));
      id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, loading, ended, index]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement) return;
      if (
        e.code === "Space" &&
        (!(e.target instanceof HTMLButtonElement) ||
          e.target.getAttribute("aria-label") === "Close presentation")
      ) {
        e.preventDefault();
        toggle();
      }
      if (e.key === "ArrowRight") seek(starts[index + 1] ?? duration);
      if (e.key === "ArrowLeft") seek(starts[Math.max(0, index - 1)]);
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [index, toggle]);
  const { explode, focus, target } = sequence(index, local);
  const exploded = explode > 0;
  return (
    <div className={styles.reel}>
      <header>
        <b>
          AL<span>.</span>
        </b>{" "}
        Ali Lakhani <i /> Engineering reel
      </header>
      <div className={styles.viewport}>
        {shot.id === "jetson-hub" && !loading && failed !== index && (
          <HubHome time={reduced ? 4 : local} reduced={reduced} />
        )}
        {shot.id === "voltcarbon" && !loading && failed !== index && (
          <SeparatorSection time={reduced ? 7 : local} />
        )}
        <Canvas
          style={
            shot.id === "voltcarbon"
              ? { opacity: 1 - sectionReveal(reduced ? 7 : local) }
              : undefined
          }
          frameloop="demand"
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, 5.3], fov: 36, near: 0.01, far: 100 }}
        >
          <hemisphereLight intensity={1.2} groundColor="#849abb" />
          <directionalLight position={[4, 6, 3]} intensity={2} />
          <directionalLight
            position={[-4, 2, -3]}
            color="#9ddcff"
            intensity={1.9}
          />
          <ShotBoundary failed={() => {}}>
            <Suspense fallback={null}>
              <Environment preset="warehouse" />
            </Suspense>
          </ShotBoundary>
          <ShotBoundary key={index} failed={() => setFailed(index)}>
            <Suspense fallback={null}>
              <Shot
                index={index}
                time={local}
                ready={setReady}
                reduced={reduced}
              />
            </Suspense>
          </ShotBoundary>
        </Canvas>
        {shot.id === "sip-and-puff" && !loading && failed !== index && (
          <GameDemo time={reduced ? 5 : local} reduced={reduced} />
        )}
        {shot.id === "aerocardia" &&
          local >= breathStart &&
          !loading &&
          failed !== index && (
            <BreathingDemo time={reduced ? Math.max(local, 23.2) : local} />
          )}
        {!reduced &&
          (shot.id === "disk-launcher" || shot.id === "voltcarbon") && (
            <div
              aria-hidden
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background: "radial-gradient(circle,#e4eff4,#809da9)",
                opacity:
                  shot.id === "disk-launcher"
                    ? fade(local, 16.4, 16.74)
                    : 1 - fade(local, 0, 0.55),
              }}
            />
          )}
        {(loading || failed === index) && (
          <p className={styles.loading}>
            {loading ? "Loading assembly…" : "CAD unavailable"}
          </p>
        )}
      </div>
      <div className={styles.copy} key={index}>
        <div className={styles.kicker}>
          0{index + 1} / 0{shots.length} &nbsp; · &nbsp;{" "}
          {exploded
            ? focus > 0.5
              ? "Component detail"
              : "Exploded assembly"
            : index < 2
              ? "Mechanism in motion"
              : reelProjects[index - 1].category}
        </div>
        <h2>{shot.name}</h2>
        <p>
          {focus > 0.5
            ? target?.[1]
            : !reduced && shot.id === "beam" && local >= 16.1
              ? "From one axis on the beam to two on the platform."
              : shot.id === "aerocardia" && local >= breathStart
                ? "The Venturi pressure difference tracks airflow. The phone shows simulated sensor readings and example results."
                : shot.caption}
        </p>
      </div>
      <footer>
        <div className={styles.chapters}>
          {shots.map((s, i) => (
            <button
              key={s.src}
              style={{ flex: s.seconds }}
              aria-label={"Jump to " + s.name}
              title={s.name}
              aria-current={index === i ? "step" : undefined}
              onClick={() => {
                seek(starts[i]);
                if (ended) setPlaying(true);
              }}
            >
              <i
                style={{
                  width:
                    MathUtils.clamp(
                      ((time - starts[i]) / s.seconds) * 100,
                      0,
                      100,
                    ) + "%",
                }}
              />
            </button>
          ))}
        </div>
        <div className={styles.controls}>
          <button
            aria-label="Previous scene"
            onClick={() => seek(starts[Math.max(0, index - 1)])}
          >
            |◀
          </button>
          <button
            className={styles.play}
            onClick={toggle}
            aria-label={
              ended
                ? "Replay"
                : playing
                  ? "Pause presentation"
                  : "Resume presentation"
            }
          >
            {ended ? "↻" : playing ? "Ⅱ" : "▶"}
          </button>
          <button
            aria-label="Next scene"
            disabled={index === shots.length - 1}
            onClick={() => seek(starts[index + 1])}
          >
            ▶|
          </button>
          <time>{clock(time)}</time>
          <input
            type="range"
            aria-label="Presentation time"
            min={0}
            max={duration}
            step={0.05}
            value={time}
            onChange={(e) => seek(e.target.valueAsNumber)}
          />
          <time>{clock(duration)}</time>
        </div>
      </footer>
    </div>
  );
}
