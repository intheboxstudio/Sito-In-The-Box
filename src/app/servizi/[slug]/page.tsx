import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SERVICES, getServiceBySlug } from "@/data/services";
import PageHead from "@/components/PageHead";
import { CONTACT } from "@/data/contact";
import ServiceHeroVisual from "@/components/ServiceHeroVisual";
import Reveal from "@/components/Reveal";

export async function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};

  return {
    title: `${service.title} | IN THE BOX STUDIO`,
    description: service.tagline,
    alternates: {
      canonical: `/servizi/${service.slug}`,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) notFound();

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.tagline,
    url: `https://www.intheboxstudio.it/servizi/${service.slug}`,
    provider: {
      "@type": "ProfessionalService",
      name: "IN THE BOX STUDIO",
      url: "https://www.intheboxstudio.it",
    },
    areaServed: [
      { "@type": "City", name: "Reggio Emilia" },
      { "@type": "Country", name: "Italia" },
    ],
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <PageHead title={service.title} lead={service.tagline}>
        <div className="mt-2xl">
          <ServiceHeroVisual stages={service.stages} />
        </div>
      </PageHead>

      <div className="container page-body max-w-[56rem]">
        <Link
          href="/#servizi"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors duration-200 hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Torna ai servizi
        </Link>

        <div className="mt-2xl space-y-[var(--section-gap-s)]">
          <Reveal>
            <h2>Cos’è, in parole semplici</h2>
            <div className="mt-lg max-w-[62ch] space-y-md text-ink-2">
              {service.intro.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Perché è una soluzione ottimale per un’azienda
            </h2>
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted">
              {service.whyOptimal.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <h2>Esempi pratici di cosa può fare</h2>
            <dl className="mt-xl grid grid-cols-1 gap-x-[var(--gap-columns)] border-t border-rule sm:grid-cols-2">
              {service.examples.map((example) => (
                <div key={example.title} className="min-w-0 border-b border-rule py-lg">
                  <dt className="text-title">{example.title}</dt>
                  <dd className="mt-xs max-w-[52ch] text-sm text-ink-2">
                    {example.description}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal>
            <h2>Cosa può sostituire o affiancare in azienda</h2>
            <ul className="mt-xl max-w-[62ch] border-t border-rule">
              {service.replaces.map((line) => (
                <li key={line} className="border-b border-rule py-md text-ink-2">
                  {line}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="border-t border-rule pt-2xl">
            <p className="lead max-w-[52ch] text-ink-2">{service.closing}</p>
            <div className="mt-xl flex flex-wrap items-center gap-md">
              <Link href={CONTACT.primaryHref} className="btn">
                {CONTACT.primaryLabel}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              {service.slug === "blog-automatici" && (
                <Link
                  href="/blog"
                  className="text-sm text-accent underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:decoration-current"
                >
                  Vedi il blog live di questo sito
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
