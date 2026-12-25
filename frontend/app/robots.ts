import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/_next/", "/admin/", "/login", "/registrieren", "/profil", "/en/login", "/en/registrieren", "/en/profil"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
