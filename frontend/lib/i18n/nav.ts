import { CATEGORY_NAV_ITEMS, CATEGORY_TYPES, EDITORIAL_NAV_ITEMS, type NavItem } from "@/lib/constants";
import type { EditorialSectionSlug } from "@/lib/types";
import { getDictionary, type Locale } from "./index";

/** Navigation items with translated labels. The hrefs stay without language prefix. */
export function getCategoryNavItems(locale: Locale): NavItem[] {
  const d = getDictionary(locale);
  return CATEGORY_NAV_ITEMS.map((item, index) => ({
    ...item,
    label: d.types[CATEGORY_TYPES[index]].plural,
    subcategories: item.subcategories.map((sub) => ({
      ...sub,
      label: d.subcategories[sub.label] ?? sub.label,
    })),
  }));
}

export function getEditorialNavItems(locale: Locale): NavItem[] {
  const d = getDictionary(locale);
  return EDITORIAL_NAV_ITEMS.map((item) => ({
    ...item,
    label: d.sections[item.href.slice(1) as EditorialSectionSlug].label,
  }));
}

export function getNavItems(locale: Locale): NavItem[] {
  return [
    ...getCategoryNavItems(locale),
    ...getEditorialNavItems(locale),
    { href: "/ueber-uns", label: getDictionary(locale).common.about, icon: "👥", subcategories: [] },
  ];
}
