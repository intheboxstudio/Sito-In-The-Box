import Link from "next/link";
import FlowField from "./FlowField";
import Magnetic from "./Magnetic";
import { CONTACT } from "@/data/contact";

export default function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero__type">
        <h1>
          <span className="mask">
            <span>Agenti che lavorano</span>
          </span>
          <span className="mask">
            <span style={{ ["--d" as string]: "110ms" }} className="em">
              a ufficio chiuso.
            </span>
          </span>
        </h1>

        <p
          className="lead rise mt-lg text-ink-2"
          style={{ ["--d" as string]: "420ms" }}
        >
          Agenti, automazioni e contenuti che lavorano mentre tu non ci sei.
        </p>

        <div
          className="rise mt-xl flex flex-col items-start gap-sm sm:flex-row sm:items-center"
          style={{ ["--d" as string]: "540ms" }}
        >
          <Magnetic>
            <Link href={CONTACT.primaryHref} className="btn">
              {CONTACT.primaryLabel}
            </Link>
          </Magnetic>
          <Magnetic strength={0.2}>
            <a href="#servizi" className="btn btn--quiet whitespace-nowrap">
              Guarda i sistemi in azione
            </a>
          </Magnetic>
        </div>
      </div>

      <FlowField className="rise" />
    </section>
  );
}
