import PlayReel from "../../components/PlayReel";
import ScrollCue from "../../components/ScrollCue";
import ZiplineStatus from "../../components/ZiplineStatus";
import Image from "next/image";
import HeroAssembly from "../../components/HeroAssembly";
import ScrollStory from "../../components/ScrollStory";
import ExperienceTimeline from "../../components/ExperienceTimeline";
import SkillsSection from "../../components/SkillsSection";
import ContactSection from "../../components/ContactSection";

export const metadata = {
  title: "Ali Lakhani – Portfolio",
  description:
    "Portfolio of Ali Lakhani – hardware, software, data, and embedded systems projects.",
};

export default function HomePage() {
  return (
    <main>
      <section id="intro">
        <div>
          <div className="byline">
            <Image
              src="/images/profile.jpeg"
              width={52}
              height={52}
              alt=""
              priority
            />
            Ali Lakhani
            <ScrollCue />
          </div>
          <div className="eyeline">
            Mechatronics Engineering · University of Waterloo
          </div>
          <h1>
            Designing intelligent machines, from hardware to{" "}
            <em>control systems.</em>
          </h1>
          <p>
            Hardware Test Engineering Intern at Zipline
            <ZiplineStatus />
            <br />
            January–May 2027 · Previously at Jetson, Aerocardia and Solid Ultra
            Battery.
          </p>
          <div className="intro-actions">
            <a className="action primary" href="#story">
              Explore projects ↓
            </a>
            <div className="reel-actions">
              <a className="action" href="/Ali_Lakhani_Resume.pdf" download>
                Resume ↓
              </a>
              <PlayReel />
            </div>
            <a
              className="action"
              href="https://www.linkedin.com/in/ali-lakhani-a676b7175/"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>
        <HeroAssembly />
      </section>
      <section id="story">
        <ScrollStory />
      </section>
      <section id="experiences">
        <ExperienceTimeline />
      </section>
      <section id="skills">
        <SkillsSection />
      </section>
      <section id="contact">
        <ContactSection />
      </section>
    </main>
  );
}
