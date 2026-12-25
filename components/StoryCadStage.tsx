// components/StoryCadStage.tsx
"use client";

import React, { Suspense, useLayoutEffect, useMemo, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import { projects } from "./showcase";
import * as THREE from "three";

/* -------------------------------------------------------------
   Clone model, center it, scale it, and control opacity safely
------------------------------------------------------------- */
function CloneWithOpacity({
  src,
  opacity,
  baseRotationDeg = [0, 0, 0],
  targetSize = 2.6,
}: {
  src: string;
  opacity: number;
  baseRotationDeg?: [number, number, number];
  targetSize?: number;
}) {
  const { scene } = useGLTF(src);
  const { cloned, scale, materials } = useMemo(() => {
    const cloned = scene.clone(true);
    const materials: THREE.Material[] = [];
    function copy(material: THREE.Material) {
      const m = material.clone();
      m.transparent = true;
      materials.push(m);
      return m;
    }
    cloned.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material) {
        obj.material = Array.isArray(obj.material)
          ? obj.material.map(copy)
          : copy(obj.material);
      }
    });
    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    cloned.position.sub(box.getCenter(new THREE.Vector3()));
    const maxDim = Math.max(size.x, size.y, size.z);
    return { cloned, materials, scale: maxDim > 0 ? targetSize / maxDim : 1 };
  }, [scene, targetSize]);

  useLayoutEffect(() => {
    materials.forEach((material) => {
      material.opacity = opacity;
      material.depthWrite = opacity > 0.5;
    });
  }, [materials, opacity]);
  useEffect(
    () => () => materials.forEach((material) => material.dispose()),
    [materials],
  );

  const baseRot = useMemo(() => {
    const [x, y, z] = baseRotationDeg;
    return new THREE.Euler(
      THREE.MathUtils.degToRad(x),
      THREE.MathUtils.degToRad(y),
      THREE.MathUtils.degToRad(z),
    );
  }, [baseRotationDeg]);

  // ✅ small perf win (don’t render if basically invisible)
  if (opacity <= 0.001) return null;

  return (
    <group rotation={baseRot} scale={scale}>
      <primitive object={cloned} />
    </group>
  );
}

type StageProps = { index: number; yaw: number; opacity: number[] };

export default function StoryCadStage({ index, yaw, opacity }: StageProps) {
  return (
    <Canvas
      frameloop="demand"
      camera={{ position: [0, 0.3, 6.7], fov: 28, near: 0.1, far: 200 }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 6, 3]} intensity={1.3} />
      <Suspense fallback={null}>
        <Environment preset="warehouse" />
      </Suspense>
      <group rotation={[0, THREE.MathUtils.degToRad(yaw), 0]}>
        {projects.map(
          (project, i) =>
            Math.abs(i - index) <= 1 && (
              <Suspense key={project.id} fallback={null}>
                <CloneWithOpacity
                  src={project.stageModel ?? project.model}
                  opacity={opacity[i]}
                  baseRotationDeg={project.rotation}
                  targetSize={2.8}
                />
              </Suspense>
            ),
        )}
      </group>
    </Canvas>
  );
}
