import type { Metadata } from "next";
import Image from "next/image";
import { getIndex } from "@/lib/blog/store";
import Link from "next/link";
import PageHead from "@/components/PageHead";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Blog | IN THE BOX STUDIO",
  description:
    "Ogni mattina un agente AI analizza le notizie più rilevanti sull'intelligenza artificiale e scrive un articolo originale in italiano, fonti alla mano. Il blog automatico che dimostra dal vivo il servizio di IN THE BOX STUDIO.",
  alternates: {
    canonical: "/blog",
  },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function BlogIndexPage() {
  const posts = await getIndex({ revalidateSeconds: 300 });

  return (
    <main>
      <PageHead
        title="Il blog che si scrive da solo"
        lead="Ogni mattina un agente legge le notizie sull’intelligenza artificiale da fonti verificate, sceglie la più rilevante e scrive un articolo originale in italiano, con le fonti citate e la sua immagine. Nessun intervento manuale: è la stessa tecnologia che progetto per i clienti, in funzione qui."
      />

      <div className="container page-body">
        {posts.length === 0 ? (
          <p className="lead max-w-[44rem] text-ink-2">
            Il primo articolo arriva a breve: l’agente pubblica ogni giorno
            intorno alle 8:30.
          </p>
        ) : (
          <>
            <h2>Scritti dall’agente, uno al giorno.</h2>
            <div className="mt-2xl grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-2xl sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex min-w-0 flex-col"
              >
                <div className="photo relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={post.coverImageUrl}
                    alt={post.coverImageAlt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col pt-md">
                  <time dateTime={post.publishedAt} className="num text-sm text-muted">
                    {formatDate(post.publishedAt)}
                  </time>
                  <h3 className="mt-xs text-title leading-[1.2] transition-colors duration-200 group-hover:text-accent">
                    {post.title}
                  </h3>
                  <p className="mt-xs flex-1 text-sm text-ink-2">{post.excerpt}</p>
                </div>
              </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
