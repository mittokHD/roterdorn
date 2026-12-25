import { MetadataRoute } from "next";
import { getAlleRezensionen, getBegriffe, getBeitraege } from "@/lib/strapi";
import { CATEGORY_TYPES, EDITORIAL_NAV_ITEMS, TYPE_META } from "@/lib/constants";
import { SITE_URL } from "@/lib/config";
import { localizeHref } from "@/lib/i18n/config";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Derive the public category pages from the central visible category list.
  const categoryRoutes = CATEGORY_TYPES.map((t) => `/${TYPE_META[t].slug}`);
  const editorialRoutes = EDITORIAL_NAV_ITEMS.map((item) => item.href);
  const editorialDetailRoutes = (await getBeitraege())
    .filter((entry) => !entry.rezension)
    .map((entry) => `/${entry.section}/${entry.slug}`);
  const taxonomyRoutes = (await getBegriffe().catch(() => [])).map((begriff) => `/${begriff.key}`);

  // List pages exist in both languages. Legal texts and articles are German only.
  const localizedRoutes = ["", "/suche", ...categoryRoutes, ...editorialRoutes, ...taxonomyRoutes];
  const englishRoutes = localizedRoutes.map((route) => localizeHref(route || "/", "en"));

  const staticRoutes = [
    ...localizedRoutes,
    ...englishRoutes,
    "/ueber-uns",
    "/impressum",
    "/datenschutz",
    ...editorialDetailRoutes,
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  // Dynamic routes (Rezensionen)
  let dynamicRoutes: MetadataRoute.Sitemap = [];

  try {
    const rezensionen = await getAlleRezensionen();

    dynamicRoutes = rezensionen.map((rezension) => {
      // Maps e.g. "Buch" to "buch"
      const typeSlug = TYPE_META[rezension.type]?.slug || "buch";
      return {
        url: `${SITE_URL}/${typeSlug}/${rezension.slug}`,
        lastModified: new Date(rezension.updatedAt || rezension.publishedAt || rezension.createdAt),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      };
    });
  } catch (error) {
    console.error("Failed to fetch rezensionen for sitemap:", error);
  }

  return [...staticRoutes, ...dynamicRoutes];
}
