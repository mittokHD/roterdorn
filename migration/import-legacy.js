/**
 * Importiert die Legacy-Metadaten aus der WordPress-Datenbank (MySQL) nach Strapi:
 * Detailzeilen, Redakteure, Originaldatum, Affiliate-Links, Begriffe,
 * Weiterleitungen und redaktionelle Beiträge.
 *
 * Läuft NACH migrate.js. Mehrfaches Ausführen ist unkritisch: vorhandene Werte
 * werden nicht überschrieben, vorhandene Einträge nicht doppelt angelegt.
 */
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import TurndownService from "turndown";
import { extractLegacyData } from "./legacy-source.js";

// wp_posts.post_date ist deutsche Ortszeit, unabhängig vom ausführenden Rechner.
process.env.TZ = "Europe/Berlin";

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

try {
  process.loadEnvFile(path.join(rootDir, ".env"));
} catch {
  // Ohne .env gelten die Umgebungsvariablen bzw. die Docker-Defaults.
}

const {
  MYSQL_HOST = "127.0.0.1",
  MYSQL_USER = "root",
  MYSQL_PASSWORD = "root",
  MYSQL_DATABASE = "wp_legacy",
  MYSQL_PORT = 3308,
  STRAPI_MIGRATION_URL,
  NEXT_PUBLIC_STRAPI_URL,
  STRAPI_WRITE_TOKEN,
} = process.env;

const API = STRAPI_MIGRATION_URL || `${NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337"}/api`;

async function api(pathname, method = "GET", data) {
  const response = await fetch(`${API}${pathname}`, {
    method,
    headers: {
      Authorization: `Bearer ${STRAPI_WRITE_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: data ? JSON.stringify({ data }) : undefined,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`${method} ${pathname}: ${response.status} ${JSON.stringify(payload.error || payload)}`);
  }
  return payload;
}

async function fetchAll(pathname) {
  const items = [];
  const separator = pathname.includes("?") ? "&" : "?";
  for (let page = 1; ; page++) {
    const { data, meta } = await api(`${pathname}${separator}pagination[page]=${page}&pagination[pageSize]=100`);
    items.push(...data);
    if (page >= meta.pagination.pageCount) return items;
  }
}

/** Legt fehlende Einträge an und liefert eine Map Schlüssel -> Eintrag. */
async function ensure(collection, keyField, wanted, query = "") {
  const existing = new Map(
    (await fetchAll(`/${collection}?${query}`)).map((item) => [item[keyField], item]),
  );
  let created = 0;
  for (const data of wanted) {
    if (existing.has(data[keyField])) continue;
    const response = await api(`/${collection}`, "POST", data);
    existing.set(data[keyField], response.data);
    created++;
  }
  console.log(`${collection}: ${created} angelegt, ${wanted.length - created} bereits vorhanden`);
  return existing;
}

const turndown = new TurndownService();
const normalize = (text) => String(text || "").replace(/\r\n?/g, "\n").trim();

/**
 * Ältere Läufe von migrate.js haben Markdown gespeichert, das die Seite als Text
 * anzeigt. Ersetzt wird nur, was seit dem Import unverändert ist.
 */
function isUntouchedMarkdown(stored, review) {
  const current = normalize(stored);
  return current !== "" && current !== review.content && current === normalize(turndown.turndown(review.rawContent));
}

async function main() {
  if (!STRAPI_WRITE_TOKEN) throw new Error("STRAPI_WRITE_TOKEN fehlt.");

  const connection = await mysql.createConnection({
    host: MYSQL_HOST,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    port: Number(MYSQL_PORT),
  });
  const legacy = await extractLegacyData(connection).finally(() => connection.end());

  const query = "populate[autor]=true&populate[begriffe]=true&populate[genres]=true";
  const published = await fetchAll(`/rezensionen?status=published&${query}`);
  const publishedIds = new Set(published.map((item) => item.documentId));
  const drafts = (await fetchAll(`/rezensionen?status=draft&${query}`))
    .filter((item) => !publishedIds.has(item.documentId));
  const bySlug = new Map([...published, ...drafts].map((item) => [item.slug, item]));

  const terms = await ensure("begriffe", "key", legacy.terms);
  const autoren = await ensure(
    "autoren",
    "name",
    [...new Set(legacy.reviews.map((review) => review.editor).filter(Boolean))].map((name) => ({ name })),
  );

  const genres = await ensure(
    "genres",
    "name",
    [...new Set(legacy.reviews.flatMap((review) => review.genreNames))].map((name) => ({
      name,
      slug: name.toLowerCase(),
    })),
  );

  // Jede Rezension wird genau einem Legacy-Beitrag zugeordnet.
  const claimed = new Map();
  const unmatched = [];
  const redirects = new Map();

  for (const review of legacy.reviews) {
    const rezension = review.slugCandidates
      .map((slug) => bySlug.get(slug))
      .find((item) => item && !claimed.has(item.documentId));

    if (!rezension) {
      unmatched.push(review);
      continue;
    }
    claimed.set(rezension.documentId, review);

    for (const from of review.slugCandidates) {
      if (!bySlug.has(from) && !redirects.has(from)) {
        redirects.set(from, { from, rezension: rezension.documentId });
      }
    }

    const data = {};
    if (!rezension.originalPublishedAt && review.publishedAt) data.originalPublishedAt = review.publishedAt;
    if (!rezension.autor && review.editor) data.autor = autoren.get(review.editor).documentId;
    if (!rezension.extraDetails?.length && review.rows.length) data.extraDetails = review.rows;
    if (!rezension.affiliateLinks?.length && review.affiliateLinks.length) {
      data.affiliateLinks = review.affiliateLinks;
    }
    const missingTerms = review.termKeys.filter(
      (key) => !rezension.begriffe?.some((term) => term.key === key),
    );
    if (missingTerms.length) {
      data.begriffe = { connect: missingTerms.map((key) => terms.get(key).documentId) };
    }

    const missingGenres = review.genreNames.filter(
      (name) => !rezension.genres?.some((genre) => genre.name === name),
    );
    if (missingGenres.length) {
      data.genres = { connect: missingGenres.map((name) => genres.get(name).documentId) };
    }
    if (isUntouchedMarkdown(rezension.content, review)) data.content = review.content;

    if (Object.keys(data).length === 0) continue;
    const status = publishedIds.has(rezension.documentId) ? "published" : "draft";
    await api(`/rezensionen/${rezension.documentId}?status=${status}`, "PUT", data);
  }
  console.log(`rezensionen: ${claimed.size} zugeordnet, ${unmatched.length} Legacy-Beiträge ohne Rezension`);
  for (const review of unmatched) console.log(`  ohne Rezension: [${review.id}] ${review.title}`);

  await ensure("weiterleitungen", "from", [...redirects.values()]);

  const reviewByPostId = new Map([...claimed].map(([documentId, review]) => [review.id, documentId]));
  await ensure(
    "beitraege",
    "legacyKey",
    legacy.articles.map(({ postId, isReviewBacked, ...article }) => {
      const rezension = isReviewBacked ? reviewByPostId.get(postId) : undefined;
      // Verknüpfte Beiträge behalten ihren Text nur in der Rezension.
      return rezension ? { ...article, content: "", rezension } : article;
    }),
    "status=published",
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
