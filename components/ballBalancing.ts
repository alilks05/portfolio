import type { Project } from "./projectTypes";

const linkage = { src: "/images/beam-linkage.webp", alt: "Crank and connecting link aligned with the MG995 servo beneath the beam" };
const pcb = { src: "/images/beam-sensor-pcb.webp", alt: "Underside of the beam sensor PCB showing traces to eight phototransistor positions" };
const beam = { src: "/images/beam-balancing.jpg", alt: "Orange ball on the beam" };
const platform = { src: "/images/stewart-balancing.jpg", alt: "Stewart platform on the test bench" };

export const ballBalancing: Project = {
  id: "ball-balancing",
  title: "Closed-Loop Ball Balancing Systems",
  cornerCad: platform,
  gallery: [linkage, beam, pcb, platform],
  tabs: [
    {
      key: "mechanical",
      label: "Mechanical",
      blocks: [
        {
          title: "Ball and Beam Assembly",
          leftMedia: { type: "cad", src: "/models/beam_balancer.glb" },
          bullets: ["Designed the assembly and engineering drawings in SolidWorks. The ball travels along a pivoting beam approximately 200 mm long."],
        },
        {
          title: "Servo-Driven Crank and Linkage",
          leftMedia: { type: "image", ...linkage },
          bullets: ["An MG995 servo turns a crank. The connecting link raises or lowers the beam, changing the direction the ball rolls."],
        },
        {
          title: "Mechanical Kinematics",
          bullets: ["Modelled the relationship between servo angle and beam inclination to relate control commands to the available mechanical travel."],
        },
        {
          title: "Stewart Platform Assembly",
          leftMedia: { type: "cad", src: "/models/stewart_platform.glb" },
          bullets: ["Extended the balancing problem to a surface. Coordinated linkage motion tilts the platform to steer the ball along two axes."],
        },
      ],
    },
    {
      key: "hardware",
      label: "Hardware",
      blocks: [
        {
          title: "Embedded Control Architecture",
          bullets: ["A Raspberry Pi 5 processed camera frames and ran the beam controller. It sent servo commands to an Arduino Mega over USB serial at 9600 baud."],
        },
        {
          title: "Camera and Servo Integration",
          leftMedia: { type: "image", ...beam },
          bullets: ["A Logitech C270 tracked the ball. The Arduino drove the MG995, and the next camera frame captured the ball’s response."],
        },
        {
          title: "Phototransistor Sensor PCB",
          leftMedia: { type: "image", ...pcb },
          bullets: ["Tested eight phototransistors as an alternative position input for the same controller.", "Arduino pins D3–D5 selected the multiplexer channel. A0 measured the analog output and D9 controlled the servo."],
        },
        {
          title: "Hardware Diagnostics and Validation",
          bullets: ["Bypassed position estimation and PID to log raw ADC readings. Most channels saturated near 1020–1023. S4 and S6 fluctuated, while S5 barely responded.", "Moving the ball did not reliably change the expected channel. A replacement PCB showed similar behaviour.", "Testing pointed to the sensing circuit or multiplexer. The electrical cause remained unresolved, so the beam continued to use camera feedback."],
        },
      ],
    },
    {
      key: "software",
      label: "Controls & Software",
      blocks: [
        {
          title: "OpenCV Ball Position Tracking",
          bullets: ["Used Python and OpenCV to isolate the ball in 640 × 480 camera frames with adjustable HSV colour thresholds."],
        },
        {
          title: "Interactive System Calibration",
          bullets: ["Selected beam endpoints to convert pixels to metres and set the ball’s travel limits.", "Calibrated servo neutral near 122° and limited commands to 92°–152°. Saved calibration values in config.json."],
        },
        {
          title: "Single-Axis PID Control",
          leftMedia: { type: "video", src: "/videos/beam-balancing.mp4", poster: beam.src },
          bullets: ["The controller used the difference between target and measured position to adjust beam inclination. The camera-based loop ran during the group presentation."],
        },
        {
          title: "Multi-Axis Stewart Platform Control",
          leftMedia: { type: "video", src: "/videos/stewart-balancing.mp4", poster: platform.src },
          bullets: ["Tracked the ball relative to a target on the surface. PID corrections changed platform orientation, and subsequent frames supplied updated position errors."],
        },
        {
          title: "Experimental PID Tuning and Dynamic Response",
          bullets: ["Tested Kp = 6, Ki = 1 and Kd = 10 as one experimental configuration. Evaluated correction strength, damping and sensitivity to camera noise.", "Reducing integral gain helped limit overshoot but could slow correction or leave residual position error. Oscillation and drift remained tuning challenges.", "Proposed future work includes automated gain trials with camera logging, travel limits and emergency stopping."],
        },
      ],
    },
  ],
};
