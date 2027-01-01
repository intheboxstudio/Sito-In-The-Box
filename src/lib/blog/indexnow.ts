/**
 * IndexNow tells Bing, Yandex, Naver and Seznam that a URL is new, instead of
 * waiting for them to come and look. Google does not take part, so this has no
 * effect there.
 *
 * The key is public by design: the engines fetch /<key>.txt from the site to
 * prove whoever submitted the URL controls the domain. It is not a secret and
 * nothing is protected by it, so it lives in the repository with the key file.
 */
const INDEXNOW_KEY = "205f82d6b7e210a4a97e7e4352eb4dc7";
const BASE_URL = "https://www.intheboxstudio.it";

export async function submitToIndexNow(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  try {
    const response = await fetch("https://api.indexnow.org/IndexNow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(BASE_URL).host,
        key: INDEXNOW_KEY,
        keyLocation: `${BASE_URL}/${INDEXNOW_KEY}.txt`,
        urlList: paths.map((path) => `${BASE_URL}${path}`),
      }),
    });
    console.info("[indexnow]", response.status, paths.join(", "));
  } catch (error) {
    // A search engine that did not hear about the post is not a reason to fail
    // the run: the post is already saved and the sitemap still carries it.
    console.warn("[indexnow] submission failed:", (error as Error).message);
  }
}
