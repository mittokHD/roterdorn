"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { localizeHref } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

type Props = Omit<ComponentProps<typeof NextLink>, "href"> & { href: string };

/** next/link that keeps the visitor in the current language. */
export default function Link({ href, ...props }: Props) {
  return <NextLink href={localizeHref(href, useLocale())} {...props} />;
}
