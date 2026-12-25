import { ballBalancing } from "./ballBalancing";
import type { Project } from "./projectTypes";
export type Showcase = Project & {
  short: string;
  category: string;
  context: string;
  summary: string;
  skills: string[];
  model: string;
  stageModel?: string;
  rotation: [number, number, number];
  note: string;
};
export const projects: Showcase[] = [
  {
    short: "Ball Balancing",
    category: "Controls & robotics",
    context: "University of Waterloo · MTE 380 · Fall 2026",
    summary:
      "Designed and tested single-axis and multi-axis ball balancing systems through mechanical kinematics, embedded sensing, computer vision and closed-loop PID control.",
    skills: [
      "SolidWorks",
      "Python",
      "OpenCV",
      "Arduino",
      "Raspberry Pi",
      "PID Control",
      "PCB Design",
      "Kinematics",
      "Embedded Systems",
    ],
    model: "/models/stewart_platform.glb",
    rotation: [0, 0, 0],
    note: "The camera-based beam controller ran during the group presentation. Raw sensor tests on two boards left the phototransistor fault unresolved.",
    ...ballBalancing,
  },
  {
    short: "Rivian R1T",
    category: "Mechanical design",
    context: "Jetson · 2026",
    summary:
      "Designed a Rivian R1T fleet service truck system for deployment across 11+ Jetson locations in North America.",
    skills: ["SolidWorks", "Tolerance analysis", "Prototyping"],
    stageModel: "/models/rivian-meshopt.glb",
    model:
      "/models/A908 - Rivian Topper - Manual Tonneau - Tall Proto-compressed.glb",
    rotation: [290, 0, 0],
    note: "Pilot installations at Jetson’s Denver lab informed changes to fit and installation before the planned rollout.",
    id: "jetson-rivian",
    title: "Jetson: Rivian R1T Fleet Vehicles",
    cornerCad: {
      src: "/images/rivianjetson.png",
      alt: "Rivian R1T fleet vehicle",
    },
    tabs: [
      {
        key: "mechanical",
        label: "Mechanical",
        blocks: [
          {
            leftMedia: {
              type: "image",
              src: "/images/rivianjetson.png",
              alt: "Rivian R1T fleet storage system",
            },
            title: "Fleet Storage System",
            bullets: [
              "Designed a truck-bed storage system for Jetson's Rivian R1T service fleet.",
              "Developed SolidWorks CAD concepts around technician storage, vehicle packaging, and field use.",
              "Performed material selection and tolerance analysis throughout the design process.",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/rivianbott.png",
              alt: "Rivian R1T storage system prototype",
            },
            title: "Prototype & Manufacturing",
            bullets: [
              "Worked with manufacturing partners to turn CAD concepts into physical prototypes.",
              "Iterated the design based on manufacturability, fit, and installation requirements.",
              "Coordinated the design with Rivian and external manufacturing partners.",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/rivianrivian.JPG",
              alt: "Rivian R1T pilot installation",
            },
            title: "Pilot Installation & Validation",
            bullets: [
              "Validated the system through pilot installations and testing at Jetson's Denver lab.",
              "Used installation feedback to identify changes before broader fleet deployment.",
              "Designed the system for rollout across 11+ Jetson locations in North America.",
            ],
          },
        ],
      },
    ],
    gallery: [
      { src: "/images/rivianjetson.png", alt: "Rivian R1T" },
      { src: "/images/rivianbott.png", alt: "Rivian R1T storage system" },
      { src: "/images/rivianrivian.JPG", alt: "Rivian R1T pilot installation" },
      { src: "/images/r4.PNG", alt: "Jetson LoRa SmartHub hardware" },
      { src: "/images/r5.jpg", alt: "Jetson HVAC hardware" },
    ],
  },
  {
    short: "JetsonHub",
    category: "Embedded systems",
    context: "Jetson · 2026",
    summary:
      "Developed a wireless communication bridge to replace the wired connection between Jetson HVAC indoor and outdoor units.",
    skills: ["LoRa", "STM32", "RS-485", "Altium", "C"],
    stageModel: "/models/jetsonhub-meshopt.glb",
    model: "/models/JetsonHub.glb",
    rotation: [90, 70, 0],
    note: "",
    id: "jetson-hub",
    title: "JetsonHub: Wireless HVAC Communication Bridge",

    story: [
      {
        number: "01",
        eyebrow: "IDEATION",
        title: "Identifying the Installation Bottleneck",
        description:
          "Analyzed installation data across ~2,000 deployed homes to identify time-intensive installation phases.",
        bullets: [
          "Field technician feedback identified wiring and connection setup as a major contributor to delayed installations.",
          "Led an HVAC lab setup to reproduce installation and wiring workflows.",
        ],
        highlight:
          "Opportunity: reduce installation complexity by eliminating unnecessary field wiring.",
        image: {
          src: "/images/lab.jpg",
          alt: "Jetson HVAC lab and installation testing",
        },
      },

      {
        number: "02",
        eyebrow: "CURRENT INFRASTRUCTURE",
        title: "Can the M1/M2 Wire Be Replaced?",
        description:
          "The existing Jetson Hub communicates with the indoor HVAC unit while M1/M2 carries communication between the indoor and outdoor units.",
        bullets: [
          "XYE communication could already operate wirelessly through the indoor Jetson Hub.",
          "The remaining question was whether the M1/M2 wired connection could also be replaced.",
        ],
        flow: ["Outdoor Unit", "M1/M2", "Indoor Unit", "Jetson Hub"],
        image: {
          src: "/images/jetsonlayout.png",
          alt: "Jetson HVAC lab and installation testing",
        },
      },

      {
        number: "03",
        eyebrow: "CHARACTERIZATION",
        title: "Understanding an Unknown Bus",
        description:
          "M1/M2 was proprietary, so I characterized the physical interface and timing before designing the bridge.",
        stats: [
          {
            label: "Physical Layer",
            value: "RS-485",
          },
          {
            label: "Data Rate",
            value: "4800 baud",
          },
          {
            label: "Bit Period",
            value: "~208 µs",
          },
        ],
        bullets: [
          "Used an oscilloscope to inspect the live differential signal and communication timing.",
          "Verified the baud rate using RS-485 converter taps and PuTTY.",
          "Observed differential voltage consistent with an RS-485 physical layer.",
        ],
        image: {
          src: "/images/oscilliscope.png",
          alt: "Jetson HVAC lab and installation testing",
        },
      },

      {
        number: "04",
        eyebrow: "DESIGN DECISION",
        title: "Don't Decode It. Bridge It.",
        description:
          "Rather than fully reverse engineering the proprietary protocol, I designed the system to transparently forward the existing communication.",
        flow: [
          "M1/M2",
          "RS-485",
          "STM32",
          "Wireless",
          "STM32",
          "RS-485",
          "M1/M2",
        ],
        bullets: [
          "Forward existing bytes without interpreting commands or registers.",
          "Preserve the existing communication between HVAC units.",
          "Avoid unnecessary dependence on proprietary protocol details.",
        ],
        highlight:
          "Design decision: treat M1/M2 as a black box and preserve its communication transparently.",
      },

      {
        number: "05",
        eyebrow: "FAULT TOLERANCE",
        title: "How Long Can Communication Be Interrupted?",
        description:
          "Physically disconnected and stressed the wired M1/M2 communication to understand failure behavior.",
        stats: [
          {
            label: "Observed Fault",
            value: "C21",
          },
          {
            label: "Fault Delay",
            value: "~110 s",
          },
        ],
        bullets: [
          "Monitored known D1D2 and XYE operating data for irregularities.",
          "Observed status and operating data begin to drift when M1/M2 communication was interrupted.",
          "Used the observed behavior to define the latency constraints for the wireless bridge.",
        ],
        image: {
          src: "/images/failuremodes.png",
          alt: "Jetson HVAC lab and installation testing",
        },
      },

      {
        number: "06",
        eyebrow: "ARCHITECTURE",
        title: "Selecting LoRa",
        description:
          "Compared Wi-Fi, BLE and LoRa for the low-data-rate HVAC link.",
        bullets: [
          "Prioritized range and building penetration.",
          "Accepted higher wireless latency because M1/M2 operated at only 4800 baud and provided substantial fault tolerance.",
          "Selected LoRa as the wireless link for the prototype.",
        ],
        highlight:
          "LoRa provided the range and building penetration needed for communication between indoor and outdoor HVAC equipment.",
        image: {
          src: "/images/LoRa.png",
          alt: "Jetson HVAC lab and installation testing",
        },
      },

      {
        number: "07",
        eyebrow: "VALIDATION",
        title: "Validate One Risk at a Time",
        description:
          "Built the system through progressively more complete test configurations instead of immediately testing the entire wireless bridge.",
        bullets: [
          "Captured live M1/M2 traffic with an STM32 to validate the physical interface and receive path.",
          "Forwarded simulated traffic between two STM32 bridges to validate TX/RX firmware and direction control.",
          "Built a complete wired STM32 bridge and verified bidirectional forwarding.",
          "Compared physical signals with an oscilloscope and monitored forwarded traffic using PuTTY.",
        ],
        highlight:
          "Each test introduced only one major new source of uncertainty.",
        image: {
          src: "/images/test.png",
          alt: "Jetson HVAC lab and installation testing",
        },
      },

      {
        number: "08",
        eyebrow: "WIRELESS TESTING",
        title: "Introducing LoRa",
        description:
          "After validating the complete wired bridge, I replaced the STM32-to-STM32 connection with LoRa.",
        bullets: [
          "Achieved basic wireless forwarding.",
          "Initial testing exposed data loss and excessive transmission delay.",
          "Used the failure to identify bottlenecks in UART servicing and LoRa transmission overhead.",
        ],
        image: {
          src: "/images/wirelessBridge.png",
          alt: "Jetson HVAC lab and installation testing",
        },
      },

      {
        number: "09",
        eyebrow: "FIRMWARE ITERATION",
        title: "Reducing Wireless Overhead",
        description:
          "Redesigned the receive and forwarding architecture to reduce the number of LoRa transmissions and lower data-loss risk.",
        flow: ["UART", "ISR", "RX Buffer", "~30 ms Gap", "LoRa Packet"],
        bullets: [
          "Moved from tight polling to interrupt-driven UART reception.",
          "Buffered received bytes instead of transmitting every byte individually.",
          "Used traffic gaps to group incoming data into larger LoRa packets.",
        ],
        highlight:
          "Small buffering delay and RAM usage traded for fewer wireless transmissions and lower data-loss risk.",
        image: {
          src: "/images/buffer.png",
          alt: "Jetson HVAC lab and installation testing",
        },
      },

      {
        number: "10",
        eyebrow: "INTEGRATION",
        title: "Final Prototype",
        description:
          "Combined the protected M1/M2 interface, STM32 firmware and LoRa communication into the complete wireless bridge architecture.",
        flow: [
          "IDU",
          "M1/M2",
          "Protected RS-485",
          "STM32",
          "LoRa",
          "STM32",
          "Protected RS-485",
          "M1/M2",
          "ODU",
        ],
        bullets: [
          "Validated the live M1/M2 interface.",
          "Demonstrated bidirectional wireless forwarding.",
          "Established the firmware architecture for the bridge.",
        ],
        image: {
          src: "/images/final.png",
          alt: "Jetson HVAC lab and installation testing",
        },
      },
    ],
  },
  {
    short: "Disk Launcher",
    category: "Robotics",
    context: "Vision-guided actuation",
    summary:
      "A stationary, camera guided turret that automatically aims and launches disks at a detected target.",
    skills: ["Flywheels", "Servos", "Motor control"],
    model: "/models/turret30kgservos.glb",
    rotation: [90, 0, 0],
    note: "The mechanical design separates launch speed from aiming. The magazine and vision system remain in development.",
    id: "disk-launcher",
    title: "Vision-Guided Autonomous Disk Launcher",
    cornerCad: { src: "/images/fullShooter.png", alt: "Full CAD" },
    tabs: [
      {
        key: "mechanical",
        label: "Mechanical",
        blocks: [
          {
            leftMedia: {
              type: "image",
              src: "/images/flywheelOring.png",
              alt: "Flywheel & Oring",
            },
            title: "Fly Wheels and O-ring",
            bullets: [
              "Designed a PLA dual-flywheel system to accelerate disks using stored rotational energy.",
              "Used a custom SLA printed O-ring interface to improve grip and reduce slip while damping vibrations.",
              "Tuned spacing and alignment so disks feed consistently without jamming or excessive drag.",
              "Iterated geometry and mounting to keep the system balanced at speed and minimize wobble.",
            ],
          },
          {
            leftMedia: {
              type: "video",
              src: "/videos/disk-launcher-demo.MP4",
              poster: "/images/turret.png",
            },
            title: "The Turret",
            bullets: [
              "Built a pan-tilt turret driven by high-torque metal-gear servos to support fast, repeatable aiming.",
              "Added a ball-bearing supported pan joint so radial loads are carried by the bearing, not the servo gearbox.",
              "Used a sandwich style support on the tilt axis to keep the servo output shaft from taking bending load.",
              "Designed the structure to stay rigid under dynamic motion (less flex improves accuracy).",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/magazine.png",
              alt: "Magazine CAD",
            },
            title: "The Magazine (in development)",
            bullets: [
              "Designed a magazine that stores multiple disks and controls single-disk release into the flywheel intake.",
              "Implemented a mechanical feed/trigger mechanism to deliver one disk at a time with consistent orientation.",
              "Added guides/retainers so disks don’t tilt or double-feed during motion and vibration.",
              "Built for fast reload and easy servicing while keeping the feed path constrained and repeatable.",
            ],
          },
        ],
      },
      {
        key: "hardware",
        label: "Hardware",
        blocks: [
          {
            leftMedia: {
              type: "image",
              src: "/images/motor.png",
              alt: "Motors + drivers",
            },
            title: "Motors and Motor Controllers Used",
            bullets: [
              "Selected compact DC motors for the flywheels to achieve high RPM in a small footprint while keeping the system lightweight.",
              "Used dedicated DC motor drivers to deliver stable current to the flywheels and maintain repeatable launch performance.",
              "Controlled the motor system with an ESP32-S3 for reliable PWM output, timing control, and modular expansion.",
              "Structured the electronics so the launcher subsystem can run independently from the vision/aiming stack.",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/servos.jpeg",
              alt: "Servos",
            },
            title: "Pan and Tilt Servos Turret",
            bullets: [
              "Used high-torque metal-gear servos for pan/tilt to handle turret moment loads and fast direction changes.",
              "Drove servos through a dedicated I2C PWM driver for clean, stable control signals.",
              "Designed the mechanical supports (bearing + sandwich mounts) so servo gears aren’t overloaded by side loads.",
              "Tuned motion profiles (speed/accel) to reduce overshoot and improve aim stability.",
            ],
          },
          {
            leftMedia: {
              type: "video",
              src: "/videos/disk-launcher-demo.MP4",
              poster: "/images/turret.png",
            },
            title: "Camera Vision System (in development)",
            bullets: [
              "Used a Raspberry Pi camera + Raspberry Pi 5 compute to detect targets and output aim commands in real time.",
              "Ran the perception loop on the Pi so vision processing stays isolated from low-level motor control.",
              "Integrated the system as a closed loop: detect → compute offset → command pan/tilt → recheck and refine.",
              "Designed the pipeline for fast iteration (swap models/thresholds without rewriting the entire stack).",
            ],
          },
        ],
      },
    ],
    gallery: [
      { src: "/images/disk1.jpeg", alt: "Photo 1" },
      { src: "/images/disk2.png", alt: "Photo 2" },
      { src: "/images/disk3.png", alt: "Photo 3" },
    ],
  },
  {
    short: "Aerocardia",
    category: "Medical devices",
    context: "Aerocardia · 2025",
    summary:
      "Engineered a Venturi flow tube with 7 sensors measuring heart and lung performance.",
    skills: ["SolidWorks", "PCB design", "ESP-IDF", "React Native"],
    model: "/models/Aerostim.glb",
    rotation: [0, 0, 0],
    note: "The case study follows the sensing path from the Venturi tube and PPG mounts through the circuit boards, firmware and dashboard.",
    id: "aerocardia",
    title: "Aerocardia: Heart & Lung Diagnostic Device",
    cornerCad: { src: "/images/aerostim-prototype-2.png", alt: "Full CAD" },
    tabs: [
      {
        key: "mechanical",
        label: "Mechanical",
        blocks: [
          {
            leftMedia: {
              type: "image",
              src: "/images/aerostim-prototype-3.png",
              alt: "Mechanical Enclosure",
            },
            title: "Mechanical Enclosure",
            bullets: [
              "Designed a compact, handheld enclosure to package the Venturi tube and all internal electronics.",
              "Applied DFM principles: simplified geometry, print-friendly orientations, consistent wall thickness, and reduced support needs.",
              "Integrated cantilevered snap-fits for open/close access, plus dedicated snap retention features for the internal battery.",
              "FDM printed in PLA to achieve the toughness and stiffness required for a protective handheld enclosure.",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/aerostim-prototype.png",
              alt: "Venturi Tube",
            },
            title: "Venturi Tube",
            bullets: [
              "Designed a short, modular Venturi geometry to maximize pressure differential between two measurement points.",
              "Used Ansys Fluent to identify the geometry that produces maximum ΔP while maintaining compact form factor.",
              "Built an instantaneous volume-flow model: Ansys-informed baseline regression + coefficient fitting using calibrated and real-world tests.",
              "Validated against a calibrated spirometer and processed datasets in Python and MATLAB to achieve <10% instantaneous flow error.",
              "Designed snap fits, screw fits, and friction fits to mount O₂, CO₂, pressure PCB, and main PCB with DFA-focused assembly alignment.",
              "SLA printed the Venturi tube to achieve the precision required for repeatable flow characteristics and tight tolerances.",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/aeroPPG.jpg",
              alt: "PPG Lip Mount",
            },
            title: "PPG Lip Mount",
            bullets: [
              "Designed a TPU lip interface to form-fit reliably on a patient’s lip for stable PPG readings.",
              "Aligned the geometry to be error-proof and reduce placement variability during measurement.",
              "Created a slide-in module that seats into a PLA lip guard mounted to the enclosure for easy replacement and cleaning.",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/aerostim-prototype-4.PNG",
              alt: "PPG Pacifier",
            },
            title: "PPG Pacifier",
            bullets: [
              "Designed a custom infant pacifier with an integrated PPG sensor at the lip to measure SpO₂ and heart rate.",
              "Modeled a custom nipple shape for improved ergonomics and consistent positioning.",
              "Prioritized modularity and water resistance to support safe, repeatable use and easier servicing.",
            ],
          },
        ],
      },
      {
        key: "hardware",
        label: "Hardware / Software",
        blocks: [
          {
            leftMedia: {
              type: "image",
              src: "/images/aerostim-prototype-6.png",
              alt: "Custom PCBs",
            },
            title: "PCB Boards",
            bullets: [
              "Designed and implemented a custom ESP32 mini board with wireless charging support, connected to a PPG sensor.",
              "Revised the main device PCB: added onboard 6-axis IMU, onboard atmospheric pressure sensor, and connectors for four external sensor boards.",
              "Designed power architecture to support an external battery and USB-C charging for standalone field use.",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/aerostim-prototype.png",
              alt: "ESP-IDF firmware",
            },
            title: "ESP-IDF Firmware",
            bullets: [
              "Implemented ESP32 firmware integrating 7 sensors with different sampling frequencies and streaming data over BLE.",
              "Built sensor-specific calibration pathways; most sensors stream raw data, while PPG uses windowed collection + averaging for robust SpO₂/HR extraction.",
              "Solved multi-rate synchronization so the user receives a reliable unified data packet at consistent intervals.",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/aerostim-prototype-7.png",
              alt: "React Native app and dashboard",
            },
            title: "React Native App + Dashboard",
            bullets: [
              "Built a React Native (Expo) app that connects via BLE and displays real-time patient metrics with the ability to save and review sessions.",
              "Computed instantaneous volume flow in-app using the calibrated Venturi equation derived from testing and simulation.",
              "Developed an online dashboard with a Supabase backend for user accounts and encrypted storage of historical experiment/session data.",
              "Visualized trends over time so users can review respiratory and sensor metrics across multiple measurements.",
            ],
          },
        ],
      },
    ],
    gallery: [
      { src: "/images/aerostim-prototype-2.png", alt: "Aerocardia - photo 1" },
      { src: "/images/aerostim-prototype-3.png", alt: "Aerocardia - photo 2" },
      { src: "/images/aerostim-prototype-4.PNG", alt: "Aerocardia - photo 3" },
      { src: "/images/aerostim-prototype-5.PNG", alt: "Aerocardia - photo 4" },
      { src: "/images/aerostim-prototype.png", alt: "Aerocardia - photo 5" },
      { src: "/images/aerostim-prototype-6.png", alt: "Aerocardia - photo 6" },
      { src: "/images/aerostim-prototype-7.png", alt: "Aerocardia - photo 7" },
      { src: "/images/aeroPPG.jpg", alt: "Aerocardia - photo 8" },
    ],
  },
  {
    short: "Solid Ultra Battery",
    category: "Manufacturing",
    context: "Solid Ultra Battery · 2025",
    summary:
      "Designing manufacturing processes for raw material extraction and EV battery design.",
    skills: ["Python", "DFM", "DFA", "Graphite processing"],
    model: "/models/funnel.glb",
    rotation: [10, 0, 0],
    note: "Airflow separates ore by density. A magnetic funnel removes iron, and Python scripts supported chamber-count testing.",
    id: "voltcarbon",
    title:
      "Solid Ultra Battery: Graphite Extraction and Lithium Ion Battery Design",
    cornerCad: {
      src: "/images/airseperator.png",
      alt: "Full CAD",
    },
    tabs: [
      {
        key: "mechanical",
        label: "Mechanical",
        blocks: [
          {
            leftMedia: {
              type: "image",
              src: "/images/airseperator.png",
              alt: "Air Classifier",
            },
            title: "Graphite Air Classifier",
            bullets: [
              "Uses aerodynamic principles to blow crushed, sieved graphitic ore through an air classifer chamber.",
              "The air classifier chamber uses the low density of graphite to separate it from the high density components in the crushed ore.",
              "Uses an industrial centrifugal fan to blow the crushed ore through the system.",
              "Extensive testing + Python scripting to determine chamber count.",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/funnel.png",
              alt: "Magnetic Separator",
            },
            title: "Iron Magnetic Separator",
            bullets: [
              "Neodymium magnet funnel to remove iron.",
              "Designed with DFA for easy magnet insertion.",
              "DFM for repeatable manufacturing.",
            ],
          },
          {
            leftMedia: {
              type: "image",
              src: "/images/voltCar.png",
              alt: "LIB Car Demo",
            },
            title: "Lithium Ion Battery Car Demo Tester",
            bullets: [
              "Remote control car for demo testing.",
              "Uses L298N motor controllers.",
              "Tests Volt’s custom batteries.",
            ],
          },
        ],
      },
      {
        key: "hardware",
        label: "Hardware",
        blocks: [
          {
            leftMedia: {
              type: "image",
              src: "/images/tga.jpeg",
              alt: "TGA data extractor",
            },
            title: "TGA & XRF Data Extractor",
            bullets: [
              "Thermogravimetric Analysis + XRF.",
              "Python pipeline for raw data processing.",
            ],
          },
        ],
      },
    ],
    gallery: [
      { src: "/images/airseperator.png", alt: "Photo 1" },
      { src: "/images/funnel.png", alt: "Photo 2" },
      { src: "/images/voltCar.png", alt: "Photo 3" },
    ],
  },
  {
    short: "Sip-and-Puff",
    category: "Assistive technology",
    context: "Accessible input",
    summary:
      "Built a pressure-based sip-and-puff controller system for accessible input and assistive device interaction.",
    skills: ["Pressure sensing", "Hardware integration"],
    model: "/models/sipandpuff.glb",
    rotation: [-20, 0, 0],
    note: "",
    id: "sip-and-puff",
    title: "Sip-and-Puff Mouth-Controlled Controller",
    gallery: [{ src: "/images/sipNpuff.jpg", alt: "Sip and puff" }],
  },
  {
    short: "VEX Robotics",
    category: "Competition robotics",
    context: "Design Team Captain",
    summary:
      "Led mechanical design and CAD of full robot assemblies for competition.",
    skills: ["Mechanical design", "CAD", "Team leadership"],
    model: "/models/Full_robot_v3.glb",
    rotation: [0, 0, 0],
    note: "",
    id: "vex",
    title: "VEX Robotics",
    gallery: [
      { src: "/images/vex1.JPG", alt: "VEX photo 1" },
      { src: "/images/vex2.JPG", alt: "VEX photo 2" },
      { src: "/images/vex3.JPG", alt: "VEX photo 3" },
      { src: "/images/vex4.JPG", alt: "VEX photo 4" },
    ],
  },
];
