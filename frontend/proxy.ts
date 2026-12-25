import { NextResponse, type NextRequest } from "next/server";
import { TYPE_META } from "@/lib/constants";
import { DEFAULT_LOCALE, localizeHref, toLocale, type Locale } from "@/lib/i18n/config";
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

  // German URLs have no prefix; /de/... would be a duplicate of them.
  if (segments[0] === DEFAULT_LOCALE) {
    return redirectTo(request, `/${segments.slice(1).join("/")}`, DEFAULT_LOCALE);
  }

  const locale = toLocale(segments[0]);
  if (locale !== DEFAULT_LOCALE) segments.shift();
  const [firstSegment, secondSegment] = segments;

  // The admin area only exists in German.
  if (locale !== DEFAULT_LOCALE && firstSegment === "admin") {
    return redirectTo(request, `/${segments.join("/")}${request.nextUrl.search}`, DEFAULT_LOCALE);
  }

  if (firstSegment && EVENT_ARCHIVE_ALIASES[firstSegment]) {
    if (secondSegment) {
      return redirectTo(request, `/event/${secondSegment}`, locale);
    }

    return redirectTo(request, EVENT_ARCHIVE_ALIASES[firstSegment], locale);
  }

  // Resolve old URL slugs here: only this way there is a real 308.
  if (secondSegment && TYPE_SLUGS.has(firstSegment)) {
    const target = await getWeiterleitung(secondSegment);
    if (target) return redirectTo(request, `/${TYPE_META[target.type].slug}/${target.slug}`, locale);
  }

  if (locale !== DEFAULT_LOCALE) return NextResponse.next();

  // Serve unprefixed URLs from the German route segment app/[lang].
  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

function redirectTo(request: NextRequest, targetPath: string, locale: Locale) {
  const url = request.nextUrl.clone();
  const [pathname, query = ""] = localizeHref(targetPath, locale).split("?");
  url.pathname = pathname;
  url.search = query ? `?${query}` : "";
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!api|_next|uploads|favicon.ico|logo.png|robots.txt|sitemap.xml).*)"],
};
