"use client";

import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type * as THREE from "three";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, OrbitControls, useGLTF } from "@react-three/drei";
import { Box3, Mesh, MeshStandardMaterial, Vector3 } from "three";
import type { OrbitControls as Controls } from "three-stdlib";
import { assemblies, assemblyMoves, type Part } from "./assemblyParts";
import styles from "./AssemblyViewer.module.css";

function prepare(scene: THREE.Group, parts: Part[]) {
  const root = scene.clone(true);
  const moves = assemblyMoves(root, parts);
  const materials: {
    material: MeshStandardMaterial;
    owner: number;
    emission: number;
  }[] = [];
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    let owner = -1;
    for (
      let parent: THREE.Object3D | null = node;
      parent && owner < 0;
      parent = parent.parent
    )
      owner = moves.findIndex((m) => m.object === parent);
    node.userData.partIndex = owner;
    function clone(source: MeshStandardMaterial) {
      const material = source.clone();
      materials.push({ material, owner, emission: material.emissive.getHex() });
      return material;
    }
    node.material = Array.isArray(node.material)
      ? node.material.map(clone)
      : clone(node.material);
  });
  function move(t: number) {
    for (const { object, start, travel } of moves)
      object.position.copy(start).addScaledVector(travel, t);
  }
  function bounds(t: number) {
    move(t);
    root.updateMatrixWorld(true);
    const box = new Box3().setFromObject(root, true);
    const size = box.getSize(new Vector3());
    return {
      center: box.getCenter(new Vector3()),
      extent: Math.max(size.x, size.y, size.z),
    };
  }
  const expanded = bounds(1),
    closed = bounds(0);
  return { root, materials, move, closed, expanded };
}

function Assembly({
  src,
  parts,
  value,
  selected,
  pick,
}: {
  src: string;
  parts: Part[];
  value: number;
  selected: number;
  pick: (index: number) => void;
}) {
  const { scene } = useGLTF(src);
  const model = useMemo(() => prepare(scene, parts), [scene, parts]);
  const invalidate = useThree((state) => state.invalidate);
  const aspect = useThree(
    (state) => state.size.width / Math.max(state.size.height, 1),
  );
  useLayoutEffect(() => {
    model.move(value);
    invalidate();
  }, [value, model, invalidate]);
  useLayoutEffect(() => {
    for (const { owner, material, emission } of model.materials) {
      material.emissive.setHex(
        selected >= 0 && owner === selected ? 0x006e99 : emission,
      );
    }
    invalidate();
  }, [model, selected, invalidate]);
  useEffect(
    () => () => model.materials.forEach(({ material }) => material.dispose()),
    [model],
  );
  const { closed, expanded } = model;
  const center = closed.center.clone().lerp(expanded.center, value).negate();
  const scale =
    (2.65 * Math.min(1, aspect)) /
    (closed.extent + (expanded.extent - closed.extent) * value);
  return (
    <group scale={scale}>
      <group position={center}>
        <primitive
          object={model.root}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation();
            pick(e.object.userData.partIndex);
          }}
          onPointerOut={(e: ThreeEvent<PointerEvent>) => {
            if (e.pointerType === "mouse") pick(-1);
          }}
          onClick={(e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            pick(e.object.userData.partIndex);
          }}
        />
      </group>
    </group>
  );
}

export default function AssemblyViewer({
  src,
  alt,
  reduce,
}: {
  src: string;
  alt: string;
  reduce: boolean;
}) {
  const parts = assemblies.get(src);
  const [value, setValue] = useState(0);
  const [selected, pick] = useState(-1);
  const controls = useRef<Controls>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  if (!parts) return <model-viewer src={src} alt={alt} camera-controls />;
  function change(target: number, animate = false) {
    cancelAnimationFrame(frame.current);
    if (!animate || reduce) {
      setValue(target);
      return;
    }
    const start = performance.now();
    function tick(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / 1200));
      setValue(value + (target - value) * t * t * (3 - 2 * t));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }
  return (
    <section className={styles.viewer} aria-label={alt}>
      <header>
        <strong>
          {src.includes("beam")
            ? "Ball and Beam Assembly"
            : "Stewart Platform Assembly"}
        </strong>
        <span>Drag to rotate · Scroll or pinch to zoom</span>
      </header>
      <div className={styles.scene}>
        <Canvas
          frameloop="demand"
          camera={{
            position: src.includes("beam") ? [3.5, 1.4, 4.3] : [1.3, 2.8, 5],
            fov: 36,
            near: 0.01,
            far: 100,
          }}
          onPointerMissed={() => pick(-1)}
        >
          <Suspense fallback={null}>
            <Environment preset="warehouse" />
          </Suspense>
          <hemisphereLight intensity={1.25} groundColor="#a6c3e8" />
          <directionalLight position={[4, 6, 3]} intensity={2.3} />
          <directionalLight position={[-4, 2, -3]} intensity={1.5} />
          <Suspense fallback={null}>
            <Assembly
              src={src}
              parts={parts}
              value={value}
              selected={selected}
              pick={pick}
            />
          </Suspense>
          <OrbitControls
            ref={controls}
            enablePan={false}
            minDistance={1}
            maxDistance={14}
          />
        </Canvas>
      </div>
      <div className={styles.panel}>
        <select
          aria-label="Highlight component"
          value={selected}
          onChange={(e) => pick(Number(e.target.value))}
        >
          <option value={-1}>Highlight a component</option>
          {parts.map((p, i) => (
            <option key={p.name} value={i}>
              {p.label}
            </option>
          ))}
        </select>
        <div className={styles.buttons}>
          <button aria-pressed={value === 0} onClick={() => change(0, true)}>
            Assembled
          </button>
          <button aria-pressed={value === 1} onClick={() => change(1, true)}>
            Exploded
          </button>
          <button
            onClick={() => {
              change(0);
              controls.current?.reset();
              pick(-1);
            }}
          >
            ↺ Reset
          </button>
        </div>
        <label>
          <input
            type="range"
            aria-label="Assembly separation"
            min="0"
            max="100"
            value={Math.round(value * 100)}
            onChange={(e) => change(Number(e.target.value) / 100)}
          />
          <output>{Math.round(value * 100)}%</output>
        </label>
      </div>
    </section>
  );
}
