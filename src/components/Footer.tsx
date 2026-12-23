import Link from "next/link";
import { CONTACT } from "@/data/contact";

export default function Footer() {
  return (
    <footer className="border-t border-rule bg-paper-2">
      <div className="container py-2xl">
        <p className="max-w-[18ch] font-display text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.08] tracking-[-0.032em] text-ink">
          Se un lavoro si ripete, qualcuno deve smettere di farlo a mano.
        </p>

        <div className="mt-2xl flex flex-col gap-lg border-t border-rule pt-lg text-sm text-ink-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-x-lg gap-y-2">
            <a
              href={`mailto:${CONTACT.email}`}
              className="transition-colors duration-200 hover:text-accent"
            >
              {CONTACT.email}
            </a>
            <a
              href={CONTACT.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors duration-200 hover:text-accent"
            >
              LinkedIn
            </a>
            <Link href="/blog" className="transition-colors duration-200 hover:text-accent">
              Blog
            </Link>
            <Link href="/privacy" className="transition-colors duration-200 hover:text-accent">
              Privacy
            </Link>
          </div>
          <p className="text-muted">
            IN THE BOX STUDIO, {CONTACT.city}. © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}
