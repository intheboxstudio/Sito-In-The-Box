import type { BlogIndexEntry } from "./types";

const norm = (tag: string) => tag.trim().toLowerCase();

/**
 * The articles closest to this one, by tag overlap weighted by rarity.
 *
 * Tags are written per article and never normalised, so most of the blog
 * carries "intelligenza artificiale" in one casing or another. A tag that
 * broad says nothing about what an article is; one carried by three says a
 * great deal. Weighting each shared tag by 1/(posts holding it) is what keeps
 * these suggestions specific, instead of returning the newest three forever.
 */
export function relatedPosts(
  slug: string,
  index: BlogIndexEntry[],
  limit = 3,
): BlogIndexEntry[] {
  const current = index.find((post) => post.slug === slug);
  if (!current) return [];

  const spread = new Map<string, number>();
  for (const post of index) {
    for (const tag of new Set(post.tags.map(norm))) {
      spread.set(tag, (spread.get(tag) ?? 0) + 1);
    }
  }

  const mine = new Set(current.tags.map(norm));
  const ranked = index
    .filter((post) => post.slug !== slug)
    .map((post) => {
      let score = 0;
      for (const tag of new Set(post.tags.map(norm))) {
        if (mine.has(tag)) score += 1 / (spread.get(tag) ?? 1);
      }
      return { post, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        Date.parse(b.post.publishedAt) - Date.parse(a.post.publishedAt),
    );

  const picked = ranked
    .filter((entry) => entry.score > 0)
    .slice(0, limit)
    .map((entry) => entry.post);

  // An article with nothing under it is a dead end, for a reader and for a
  // crawler alike. Top up with the newest until the row is full.
  for (const { post } of ranked) {
    if (picked.length >= limit) break;
    if (!picked.includes(post)) picked.push(post);
  }

  return picked;
}
