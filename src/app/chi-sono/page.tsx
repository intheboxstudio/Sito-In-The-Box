import type { Metadata } from "next";
import About from "@/components/About";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = {
  title: "Chi sono | IN THE BOX STUDIO",
  description:
    "Marco Losso, perito informatico con sede a Reggio Emilia, esperto in intelligenza artificiale, agenti IA e automazioni aziendali per clienti in tutta Italia.",
  alternates: {
    canonical: "/chi-sono",
  },
};

export default function ChiSonoPage() {
  return (
    <main>
      <PageHead
        title="Chi sono"
        lead="Un perito informatico a Reggio Emilia che costruisce agenti AI, automazioni e contenuti per aziende e professionisti in tutta Italia."
      />
      <About />
    </main>
  );
}
