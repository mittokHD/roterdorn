import { NextResponse, type NextRequest } from "next/server";
import { TYPE_META } from "@/lib/constants";
import { getWeiterleitung } from "@/lib/strapi";

const TYPE_SLUGS = new Set(Object.values(TYPE_META).map((meta) => meta.slug));

const EVENT_ARCHIVE_ALIASES: Record<string, string> = {
  events: "/event",
  veranstaltung: "/event?genre=Veranstaltungen",
  veranstaltungen: "/event?genre=Veranstaltungen",
  konzert: "/event?genre=Konzert",
  lesung: "/event?genre=Lesung",
  theater: "/event?genre=Theater",
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  const [firstSegment, secondSegment] = segments;

  if (firstSegment && EVENT_ARCHIVE_ALIASES[firstSegment]) {
    if (secondSegment) {
      return redirectTo(request, `/event/${secondSegment}`);
    }

    return redirectTo(request, EVENT_ARCHIVE_ALIASES[firstSegment]);
  }

  // Alte URL-Slugs hier auflösen: nur so gibt es einen echten 308.
  if (secondSegment && TYPE_SLUGS.has(firstSegment)) {
    const target = await getWeiterleitung(secondSegment);
    if (target) return redirectTo(request, `/${TYPE_META[target.type].slug}/${target.slug}`);
  }

  return NextResponse.next();
}

function redirectTo(request: NextRequest, targetPath: string) {
  const url = request.nextUrl.clone();
  const [pathname, query = ""] = targetPath.split("?");
  url.pathname = pathname;
  url.search = query ? `?${query}` : "";
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!api|_next|uploads|favicon.ico|robots.txt|sitemap.xml).*)"],
};
