import { Section } from "@/components/website/home/sections";
import { getHomeSections } from "@/lib/content/home";
import { BriefSelection } from "@/components/website/home/brief-selection";
import { CinematicHome } from "@/components/animations/cinematic-home";
import "lenis/dist/lenis.css";
import "./home.css";
import "./motion.css";
import "./technology.css";
import "./process.css";

export default function HomePage() {
  return <BriefSelection><CinematicHome>{getHomeSections().map((section, index) =>
    <Section key={section.id} section={section} index={index} />)}</CinematicHome></BriefSelection>;
}
