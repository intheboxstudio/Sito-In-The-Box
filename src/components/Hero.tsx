import Link from "next/link";
import LightField from "./LightField";
import { CONTACT } from "@/data/contact";

export default function Hero() {
  return (
    <section id="top" className="hero">
      <LightField className="light" />

      <h1>
        <span className="settle block">Agenti che lavorano</span>
        <span className="settle block" style={{ ["--d" as string]: "70ms" }}>
          a ufficio chiuso.
        </span>
      </h1>

      <p className="lead settle mt-lg text-ink-2" style={{ ["--d" as string]: "150ms" }}>
        Progetto agenti AI, automazioni e chatbot per aziende e professionisti
        italiani.
      </p>

      <div
        className="settle mt-xl flex flex-col items-center gap-sm sm:flex-row"
        style={{ ["--d" as string]: "230ms" }}
      >
        <Link href={CONTACT.primaryHref} className="btn">
          {CONTACT.primaryLabel}
        </Link>
        <a href="#servizi" className="btn btn--quiet whitespace-nowrap">
          Guarda i sistemi in azione
        </a>
      </div>
    </section>
  );
}
