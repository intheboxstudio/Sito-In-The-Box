import OpeningAct from "@/components/OpeningAct";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import Process from "@/components/Process";
import Audience from "@/components/Audience";
import About from "@/components/About";
import Contact from "@/components/Contact";

export const revalidate = 300;

export default function Home() {
  return (
    <main id="main">
      <OpeningAct />
      <Services />
      <Projects />
      <Process />
      <Audience />
      <About />
      <Contact />
    </main>
  );
}
