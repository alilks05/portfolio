import { useEffect, useMemo, useLayoutEffect } from "react";
import { useGLTF } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import {
  AnimationMixer,
  Box3,
  BufferGeometry,
  Euler,
  Group,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  MathUtils,
  Mesh,
  Vector3,
} from "three";

const ease = MathUtils.smoothstep;
const lerp = MathUtils.lerp;
const mid = (object: Group | Mesh) =>
  new Box3().setFromObject(object, true).getCenter(new Vector3());

function still(src: Group) {
  const root = src.clone(true);
  const box = new Box3().setFromObject(root, true);
  return {
    root,
    center: box.getCenter(new Vector3()),
    extent: Math.max(...box.getSize(new Vector3()).toArray()),
  };
}

// Place the same moving ball in the common coordinate system of both models.
// The receiving pose is sampled from the first frame of the native CircleDemo.
export function Handoff({
  time,
  fit,
  initialView,
  initialScale,
}: {
  time: number;
  fit: number;
  initialView: Euler;
  initialScale: number;
}) {
  const beam = useGLTF("/models/beam_balancer.glb"),
    platform = useGLTF("/models/stewart_platform.glb");
  const { a, b, from, to, ball } = useMemo(() => {
    const a = still(beam.scene),
      b = still(platform.scene);
    const mixer = new AnimationMixer(b.root);
    mixer.clipAction(platform.animations[0]).play();
    mixer.setTime(0);
    b.root.updateMatrixWorld(true);
    const first = a.root.getObjectByName("Ball") as Mesh;
    const last = b.root.getObjectByName("Ball") as Mesh;
    const from = mid(first).sub(a.center),
      to = mid(last).sub(b.center);
    first.visible = last.visible = false;
    const ball = last.clone();
    ball.visible = true;
    ball.position.set(0, 0, 0);
    return { a, b, from, to, ball };
  }, [beam, platform]);
  const reveal = ease(time, 0, 1),
    settle = ease(time, 2.55, 3.9);
  const left = new Vector3(
    -fit * (0.86 * reveal + 3.5 * settle),
    -0.28 * reveal,
    0,
  );
  const right = new Vector3(
    fit * (0.86 + 3.5 * (1 - reveal)) * (1 - settle),
    -0.38 * (1 - settle),
    0,
  );
  const scaleA = lerp(initialScale, (fit * 1.25) / a.extent, reveal);
  const scaleB = (fit * lerp(1.43, 2.55, settle)) / b.extent;
  const angleA = new Euler(
    lerp(initialView.x, 0.14, reveal),
    lerp(initialView.y, 0.242, reveal),
    0,
  );
  const angleB = new Euler(0.16, 0.24, 0);
  const start = from
    .clone()
    .multiplyScalar(scaleA)
    .applyEuler(angleA)
    .add(left);
  const end = to.clone().multiplyScalar(scaleB).applyEuler(angleB).add(right);
  const flight = MathUtils.clamp((time - 1) / 1.12, 0, 1);
  // Both exports use a 40 mm ball. Keep its native size in each assembly.
  const ballScale = lerp(scaleA, scaleB, flight);
  const arc = (t: number) => 4 * t * (1 - t);
  const pos = start.lerp(end, flight);
  pos.y +=
    0.91 * arc(flight) +
    0.21 * arc(MathUtils.clamp((time - 2.12) / 0.44, 0, 1)) +
    0.05 * arc(MathUtils.clamp((time - 2.56) / 0.22, 0, 1));
  return (
    <>
      <group position={left} rotation={angleA} scale={scaleA}>
        <group position={a.center.clone().negate()}>
          <primitive object={a.root} />
        </group>
      </group>
      <group position={right} rotation={angleB} scale={scaleB}>
        <group position={b.center.clone().negate()}>
          <primitive object={b.root} />
        </group>
      </group>
      <group position={pos} scale={ballScale} rotation={[0, 0, -flight * 10]}>
        <primitive object={ball} />
      </group>
    </>
  );
}

// The launcher export has baked coordinates, including the two wheel centres.
// Rotate each part about its own centre, never about the GLB origin.
export function launcherRig(root: Group) {
  const parts = ["Disc", "WheelA", "WheelB"].map((name) => {
    const mesh = root.getObjectByName(name) as Mesh;
    if (name === "Disc" && mesh.material instanceof MeshStandardMaterial)
      mesh.material.color.set("#ff981f");
    return { mesh, pivot: mid(mesh), start: mesh.position.clone() };
  });
  return (time: number) => {
    const u = time - 14.1;
    const feed = ease(u, 0.3, 1.35),
      flight = MathUtils.clamp((u - 1.35) / 1.25, 0, 1);
    parts.forEach(({ mesh, pivot, start }, i) => {
      mesh.rotation.set(0, 0, 0);
      mesh.scale.setScalar(1);
      if (u < 0) return;
      const point = pivot.clone();
      if (i) {
        mesh.rotation.y = (i === 1 ? 1 : -1) * u * u * 6;
      } else {
        point.lerp(new Vector3(0.677, 0.905, 1.18), feed);
        point.x -= 0.46 * flight;
        point.y -= 0.021 * flight * flight;
        point.z += 0.048 * flight * flight;
        mesh.rotation.set(
          ((feed * Math.PI) / 2) * (1 - ease(flight, 0.08, 0.7)),
          (-Math.PI / 2) * ease(flight, 0.08, 0.7),
          flight * 12,
        );
        mesh.scale.setScalar(1 + ease(flight, 0.58, 1) * 4);
      }
      mesh.position
        .copy(start)
        .add(point)
        .sub(
          pivot.clone().multiply(mesh.scale).applyQuaternion(mesh.quaternion),
        );
    });
  };
}

// This export batches the goal and wheels into material meshes. The palette
// cells identify complete surfaces. Keep all vertex data shared with the GLB.
function vexRig(scene: Group) {
  const root = scene.clone(true);
  root.rotation.z = 0.5034;
  root.updateMatrixWorld(true);
  const chassis = new Group(),
    goal = new Group();
  chassis.add(root);
  const wheels = [new Group(), new Group()];
  const geometry: BufferGeometry[] = [];
  const meshes: Mesh[] = [];
  root.traverse((node) => {
    // The two hardware batches on the goal post are instanced separately.
    if (node instanceof InstancedMesh) {
      const instance = new Matrix4();
      node.getMatrixAt(0, instance);
      if (
        new Vector3().setFromMatrixPosition(
          instance.premultiply(node.matrixWorld),
        ).y > 0.4
      ) {
        const hardware = node.clone();
        hardware.matrix
          .copy(node.matrixWorld)
          .decompose(hardware.position, hardware.quaternion, hardware.scale);
        goal.add(hardware);
        node.visible = false;
      }
    } else if (node instanceof Mesh) meshes.push(node);
  });
  for (const mesh of meshes) {
    const source: BufferGeometry = mesh.geometry,
      uv = source.getAttribute("uv"),
      pos = source.getAttribute("position"),
      idx = source.index;
    if (!uv || !idx) continue;
    const groups = [[], [], [], []] as number[][];
    const point = new Vector3();
    for (let f = 0; f < idx.count; f += 3) {
      const a = idx.getX(f);
      const slot = Math.floor(uv.getX(a) * 64);
      let group = 0;
      if (slot >= 32 && slot <= 34) group = 1;
      else if (slot === 2 || slot === 4 || slot === 5 || slot === 24) {
        point.fromBufferAttribute(pos, a).applyMatrix4(mesh.matrixWorld);
        if (point.y < 0.04 && (point.z > 0.205 || point.z < -0.094))
          group = point.x < -0.2 ? 2 : 3;
      }
      groups[group].push(a, idx.getX(f + 1), idx.getX(f + 2));
    }
    if (groups[0].length === idx.count) continue;
    for (const [i, indices] of groups.entries()) {
      if (!indices.length) continue;
      const g = new BufferGeometry();
      for (const [name, attr] of Object.entries(source.attributes))
        g.setAttribute(name, attr);
      g.setIndex(indices);
      geometry.push(g);
      const part = new Mesh(g, mesh.material);
      part.applyMatrix4(mesh.matrixWorld);
      part.frustumCulled = false;
      [chassis, goal, ...wheels][i].add(part);
    }
    mesh.visible = false;
  }
  wheels.forEach((wheel, i) => {
    wheel.position.set(i === 0 ? -0.362 : -0.046, -0.018, 0);
    wheel.children.forEach((c) => c.position.sub(wheel.position));
    chassis.add(wheel);
  });
  return {
    chassis,
    goal,
    wheels,
    dispose: () => geometry.forEach((g) => g.dispose()),
  };
}

export function VexPickup({
  scene,
  time,
  fit,
}: {
  scene: Group;
  time: number;
  fit: number;
}) {
  const rig = useMemo(() => vexRig(scene), [scene]);
  const invalidate = useThree((s) => s.invalidate);
  const approach = ease(time, 0.5, 3.5),
    grip = ease(time, 3.5, 4.2),
    lift = ease(time, 4.2, 5.6),
    reverse = ease(time, 5.8, 8);
  const drive = 0.51 * (1 - approach) + 0.29 * reverse;
  const height = 0.165 * lift;
  const travel = drive - 0.51;
  useLayoutEffect(() => {
    rig.wheels.forEach((wheel) => (wheel.rotation.z = -travel / 0.052));
    invalidate();
  }, [rig, travel, invalidate]);
  useEffect(() => () => rig.dispose(), [rig]);
  const zoom =
    fit *
    (2.17 + 0.77 * ease(time, 1.6, 3.6) - 0.85 * ease(time, 5.1, 6.6)) *
    ease(time, 0, 0.5) *
    (1 - ease(time, 8.3, 9));
  return (
    <group rotation={[0.14, 0.32 + 0.32 * ease(time, 3, 7), 0]} scale={zoom}>
      <group
        position={[
          0.2 - 0.12 * (1 - approach) - 0.29 * reverse,
          -0.43 + 0.39 * ease(time, 1.6, 3.6) - 0.48 * ease(time, 5.1, 6.6),
          -0.06,
        ]}
      >
        <primitive
          object={rig.goal}
          position={[-0.179 + 0.29 * reverse, -0.09 + height, 0]}
        />
        <group position-x={drive}>
          <primitive object={rig.chassis} />
          {/* Cyan guides distinguish the illustrative pickup carriage from the CAD. */}
          <group position={[-0.333, height, 0.075]}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.035, 0.05, 0.38]} />
              <meshStandardMaterial color="#1985ad" />
            </mesh>
            {[-1, 1].map((sign) => (
              <group key={sign} position-z={sign * (0.19 - 0.037 * grip)}>
                <mesh position-x={-0.152}>
                  <boxGeometry args={[0.324, 0.03, 0.018]} />
                  <meshStandardMaterial color="#4cc9f0" />
                </mesh>
                <mesh position={[-0.266, -0.012, -sign * 0.015]}>
                  <boxGeometry args={[0.106, 0.038, 0.022]} />
                  <meshStandardMaterial color="#0e4763" />
                </mesh>
              </group>
            ))}
          </group>
        </group>
        <gridHelper args={[3, 24, 0x427193, 0x1d455c]} position-y={-0.071} />
      </group>
    </group>
  );
}
