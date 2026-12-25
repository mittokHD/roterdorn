// Liest die Legacy-Daten aus der WordPress-Datenbank. Schreibt nichts.
import { wpAutop } from "./wp-html.js";

const POST_TYPES = ["post", "buch", "film", "musik", "spiel", "event"];

const editorialSections = { news: "neuigkeiten", artikel: "artikel", interview: "interview" };

const taxonomyLabels = {
  buchkategorie: "Kategorie",
  buchautor: "Autor",
  herausgeber: "Herausgeber",
  zeichner: "Zeichner",
  buchsprecher: "Sprecher",
  buchverlag: "Verlag",
  buchgenre: "Genre",
  filmkategorie: "Kategorie",
  darsteller: "Darsteller",
  regie: "Regie",
  filmstudio: "Filmstudio",
  filmgenre: "Genre",
  serie: "Serie",
  spielkategorie: "Kategorie",
  spielautor: "Autor",
  publisher: "Verlag / Publisher",
  spielentwickler: "Entwickler",
  spielgenre: "Genre",
  releasekategorie: "Kategorie",
  musiker: "Musiker",
  label: "Label",
  musikgenre: "Genre",
};

const typeMap = {
  buch: "Buch",
  film: "Film",
  musik: "Musik",
  spiel: "Spiel",
  event: "Event",
};

const categoryTypeMap = {
  35: "Film",
  3: "Musik",
  37: "Spiel",
  5: "Event",
};

const eventGenres = { 5: "Konzert", 1387: "Lesung", 2426: "Veranstaltungen", 3373: "Theater" };

const eventCategoryIds = new Set(Object.keys(eventGenres).map(Number));

const rowsByPostType = {
  buch: [
    "buchkategorie",
    "buchautor",
    "herausgeber",
    "zeichner",
    "buchsprecher",
    "buchverlag",
    "buchgenre",
    "isbn",
    "seitenzahl",
    "buchformat",
    "preis",
    "erscheinungsdatum",
    "sprache",
  ],
  film: [
    "filmkategorie",
    "darsteller",
    "regie",
    "filmstudio",
    "filmgenre",
    "serie",
    "fsk",
    "filmlaufzeit",
    "erscheinungsdatum",
    "sprache",
  ],
  musik: [
    "releasekategorie",
    "musiker",
    "label",
    "musikgenre",
    "musiklaufzeit",
    "tracklist",
    "releasedatum",
    "erscheinungsdatum",
    "sprache",
  ],
  spiel: [
    "spielkategorie",
    "spielautor",
    "publisher",
    "spielentwickler",
    "spielgenre",
    "serie",
    "erscheinungsdatum",
    "sprache",
  ],
  event: ["ort", "ortlink", "zeitstart", "zeitende", "sprache"],
  post: ["erscheinungsdatum", "sprache"],
};

const metaLabels = {
  isbn: "ISBN",
  seitenzahl: "Seiten",
  buchformat: "Format",
  preis: "Preis",
  erscheinungsdatum: "Erscheinungsdatum",
  sprache: "Sprache",
  fsk: "FSK",
  filmlaufzeit: "Laufzeit",
  musiklaufzeit: "Laufzeit",
  tracklist: "Tracklist",
  releasedatum: "Releasedatum",
  ort: "Ort",
  ortlink: "Website",
  zeitstart: "Start",
  zeitende: "Ende",
};

function cleanTermName(name) {
  return String(name).replace(/\s*\|\s*/g, " ").replace(/\s+/g, " ").trim();
}

function formatDateValue(value) {
  const raw = String(value || "").trim();
  if (/^\d{8}$/.test(raw)) {
    return `${raw.slice(6, 8)}.${raw.slice(4, 6)}.${raw.slice(0, 4)}`;
  }
  return raw;
}

function formatMetaValue(key, value) {
  const raw = String(value || "").trim();
  if (!raw) return null;

  if (key === "erscheinungsdatum" || key === "releasedatum" || key === "zeitstart" || key === "zeitende") {
    return formatDateValue(raw);
  }
  if (key === "filmlaufzeit" || key === "musiklaufzeit") {
    return `${raw} Minuten`;
  }
  if (key === "fsk") {
    return `FSK ${raw}`;
  }
  return raw;
}

function formatMetaHref(key, value) {
  const raw = String(value || "").trim();
  if (!raw) return undefined;

  if (key === "ortlink" && /^https?:\/\//i.test(raw)) {
    return raw;
  }

  return undefined;
}

function byName(a, b) {
  return a.localeCompare(b, "de", { sensitivity: "base" });
}

function mapPostType(postType, meta = {}) {
  if (typeMap[postType]) return typeMap[postType];
  return categoryTypeMap[meta._yoast_wpseo_primary_category] || "Buch";
}

function taxonomyHref(taxonomy, slug) {
  return `/${taxonomy}/${slug}`;
}

function generateSlug(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

function publicSlugs(post) {
  return [
    post.post_name,
    `${post.post_name}-${post.ID}`,
    generateSlug(post.post_title),
    `${generateSlug(post.post_title)}-${post.ID}`,
  ].filter(Boolean);
}

function mapEffectivePostType(post, meta, categoryIdsByPost) {
  const categories = categoryIdsByPost.get(post.ID) || new Set();
  if ([...categories].some((categoryId) => eventCategoryIds.has(categoryId))) {
    return "Event";
  }

  if (typeMap[post.post_type]) return typeMap[post.post_type];

  return categoryTypeMap[meta._yoast_wpseo_primary_category] || "Buch";
}

function rowKeysForType(type) {
  const postType = Object.entries(typeMap).find(([, mappedType]) => mappedType === type)?.[0];
  return rowsByPostType[postType] || rowsByPostType.post;
}

function decodeEntities(value) {
  return String(value || "")
    .replace(/&#(\d+);/g, (_match, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_match, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function createExcerpt(html) {
  const text = decodeEntities(html)
    .replace(/\[caption[^\]]*\][\s\S]*?\[\/caption\]/gi, " ")
    .replace(/https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)[^\s<]*/gi, " ")
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script\s*>/gi, " ")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style\s*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= 220) return text;

  const shortened = text.slice(0, 220);
  const lastSpace = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, lastSpace > 140 ? lastSpace : 220).trimEnd()}...`;
}

export async function extractLegacyData(connection) {
  const [posts] = await connection.execute(
    `
      SELECT p.ID, p.post_title, p.post_name, p.post_type, p.post_date, p.post_content, u.display_name AS editor
      FROM wp_posts p
      LEFT JOIN wp_users u ON u.ID = p.post_author
      WHERE p.post_status = 'publish'
        AND p.post_type IN (${POST_TYPES.map(() => "?").join(", ")})
      ORDER BY p.ID
    `,
    POST_TYPES,
  );

  const [metaRows] = await connection.execute("SELECT post_id, meta_key, meta_value FROM wp_postmeta");

  const [termRows] = await connection.execute(`
    SELECT tr.object_id AS post_id, tt.taxonomy, t.term_id, t.name, t.slug
    FROM wp_term_relationships tr
    JOIN wp_term_taxonomy tt ON tt.term_taxonomy_id = tr.term_taxonomy_id
    JOIN wp_terms t ON t.term_id = tt.term_id
    ORDER BY tr.object_id, tt.taxonomy, t.name
  `);

  const metaByPost = new Map();
  for (const row of metaRows) {
    const meta = metaByPost.get(row.post_id) || {};
    meta[row.meta_key] = row.meta_value;
    metaByPost.set(row.post_id, meta);
  }

  const categoryIdsByPost = new Map();
  const categorySlugsByPost = new Map();
  const termsByPost = new Map();
  const termsByKey = new Map();
  const postIds = new Set(posts.map((post) => post.ID));

  for (const row of termRows) {
    if (row.taxonomy === "category") {
      const ids = categoryIdsByPost.get(row.post_id) || new Set();
      ids.add(Number(row.term_id));
      categoryIdsByPost.set(row.post_id, ids);
      categorySlugsByPost.set(row.post_id, [...(categorySlugsByPost.get(row.post_id) || []), row.slug]);
      continue;
    }
    if (!taxonomyLabels[row.taxonomy] || !postIds.has(row.post_id)) continue;

    const key = `${row.taxonomy}/${row.slug}`;
    const name = cleanTermName(row.name);
    termsByKey.set(key, { key, taxonomy: row.taxonomy, name, slug: row.slug });

    const taxonomies = termsByPost.get(row.post_id) || {};
    taxonomies[row.taxonomy] = [
      ...(taxonomies[row.taxonomy] || []),
      { key, label: name, href: taxonomyHref(row.taxonomy, row.slug), slug: row.slug },
    ];
    termsByPost.set(row.post_id, taxonomies);
  }

  const reviews = [];
  const articles = [];

  for (const post of posts) {
    const meta = metaByPost.get(post.ID) || {};
    const terms = termsByPost.get(post.ID) || {};
    const type = mapEffectivePostType(post, meta, categoryIdsByPost);
    const slug = generateSlug(post.post_title);
    const publishedAt = post.post_date ? new Date(post.post_date).toISOString() : undefined;
    const asin = String(meta.amazon_asin || "").trim();

    const rows = [];
    for (const key of rowKeysForType(type)) {
      if (taxonomyLabels[key]) {
        const unique = new Map((terms[key] || []).map((term) => [term.href, term]));
        const values = [...unique.values()]
          .sort((a, b) => byName(a.label, b.label))
          .map(({ label, href, slug: termSlug }) => ({ label, href, slug: termSlug }));
        if (values.length > 0) rows.push({ label: taxonomyLabels[key], values });
        continue;
      }
      const value = formatMetaValue(key, meta[key]);
      if (value) {
        rows.push({
          label: metaLabels[key] || key,
          values: [{ label: value, href: formatMetaHref(key, meta[key]) }],
        });
      }
    }

    const genreNames = type === "Event"
      ? [...(categoryIdsByPost.get(post.ID) || [])].map((id) => eventGenres[id]).filter(Boolean)
      : type === "Musik" && terms.musiker ? ["Musiker"] : [];

    reviews.push({
      id: post.ID,
      genreNames,
      rawContent: post.post_content || "",
      content: wpAutop(post.post_content),
      title: post.post_title,
      // Reihenfolge wie in migrate.js: Suffix-Variante zuerst, sie ist eindeutig.
      slugCandidates: [...new Set([
        `${slug}-${post.ID}`,
        slug,
        post.post_name,
        post.post_name && `${post.post_name}-${post.ID}`,
      ].filter(Boolean))],
      editor: post.editor || undefined,
      publishedAt,
      rows,
      affiliateLinks: asin
        ? [{ provider: "Amazon", label: "Bei Amazon ansehen", url: `https://www.amazon.de/dp/${asin}` }]
        : [],
      termKeys: [...new Set(Object.values(terms).flat().map((term) => term.key))],
    });

    for (const category of categorySlugsByPost.get(post.ID) || []) {
      const section = editorialSections[category];
      if (!section) continue;
      articles.push({
        postId: post.ID,
        legacyKey: `${section}/${post.ID}`,
        section,
        title: decodeEntities(post.post_title),
        slug,
        legacySlug: post.post_name || slug,
        reviewType: type,
        editor: post.editor || undefined,
        originalPublishedAt: publishedAt,
        excerpt: createExcerpt(post.post_content || ""),
        content: post.post_content || "",
        isReviewBacked: Boolean(typeMap[post.post_type]),
      });
    }
  }

  return { reviews, articles, terms: [...termsByKey.values()] };
}
