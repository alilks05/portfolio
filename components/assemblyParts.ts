import { Vector3, Matrix3, type Group } from "three";

export type Part = { name: string; label: string; offset: Vector3 };

// Additional travel in assembly axes, in millimetres. Child nodes inherit
// their parent's travel (the ball rides on the plate, for example).
function part(
  name: string,
  label: string,
  x: number,
  y: number,
  z: number,
): Part {
  return { name, label, offset: new Vector3(x, y, z).multiplyScalar(0.001) };
}

const platform = [
  part("Ball", "Ball", 0, 55, 0),
  part("TopPlate", "Upper platform", 0, 105, 0),
  ...[1, 2, 3].flatMap((i) => {
    const angle = ((i - 1) * 2 * Math.PI) / 3;
    function leg(node: string, label: string, x: number, y: number, z: number) {
      return part("Leg" + i + "_" + node, "Leg " + i + " · " + label, x, y, z);
    }
    return [
      leg("UpperLink", "Upper link", 22, 55, 0),
      leg("LowerArm", "Lower arm", 58, 27, -35),
      leg("Servo", "Servo", 28, 12, 65),
      leg("Mount", "Servo mount", 0, 0, 0),
    ].map((entry) => ({
      ...entry,
      offset: entry.offset.applyAxisAngle(new Vector3(0, 1, 0), angle),
    }));
  }),
  part("BasePlate", "Base plate", 0, -56, 0),
];
const beam = [
  part("Ball_carrier", "Ball", 0, 110, 0),
  part("Light_ball_trough", "Ball trough", 0, 64, 0),
  part("Beam", "Beam", 0, 23, 0),
  part("Sensor_PCB", "Sensor PCB", 0, -15, 0),
  part("Clip_slider", "Sliding link", 0, -12, 64),
  part("rotation_rod", "Pivot rod", 0, 0, 104),
  part("Acrylic_link", "Acrylic linkage", 0, 0, 66),
  part("Bearing", "Bearing", 0, 0, 88),
  part("3mm_pin", "Crank pin", 0, 0, 98),
  part("Servo_horn", "Servo horn", 0, 0, 32),
  part("motor_horn_attachment", "Horn attachment", 0, 0, 13),
  part("Servo", "Servo", 0, 0, -44),
  part("Frame", "Frame", 0, 0, 0),
];

// Presentation copies retain the source axes. The launcher is shown with
// its existing 90-degree rotation, so negative Z lifts parts off the base.
const launcher = [
  part("WheelA", "Flywheel 1", 0, 98, 16),
  part("WheelB", "Flywheel 2", 0, 98, -30),
  part("Disc", "Disk", -99, 0, 44),
  part("Housing", "Launcher body", 0, 0, -26),
  part("Drive", "Turret drive", 0, 0, 45),
  part("Base", "Pan base", 0, 0, 119),
];
const aerocardia = [
  part("UpperShell", "Upper shell", 0, 68, 0),
  part("PressurePCB", "Pressure PCB", 0, 33, 0),
  part("Mouthpiece", "Mouthpiece", -52, 0, 0),
  part("Venturi", "Venturi tube", 0, 0, 0),
  part("FrontSensor", "Sensor module 1", 0, 0, 52),
  part("RearSensor", "Sensor module 2", 0, 0, -52),
  part("MainPCB", "Main PCB", 0, -10, 0),
  part("LipModule", "Lip mount", -40, -19, 0),
  part("LowerShell", "Lower shell", 0, -57, 0),
];

export const assemblies = new Map([
  ["/models/launcher-parts.glb", launcher],
  ["/models/aerocardia-parts.glb", aerocardia],
  ["/models/stewart_platform.glb", platform],
  ["/models/beam_balancer.glb", beam],
]);

export function assemblyMoves(root: Group, parts: Part[]) {
  root.updateMatrixWorld(true);
  return parts.map((part) => {
    const object = root.getObjectByName(part.name);
    if (!object?.parent) throw Error("Missing CAD node " + part.name);
    const inverse = new Matrix3()
      .setFromMatrix4(object.parent.matrixWorld)
      .invert();
    return {
      object,
      start: object.position.clone(),
      travel: part.offset.clone().applyMatrix3(inverse),
    };
  });
}
