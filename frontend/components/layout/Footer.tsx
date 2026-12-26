"use client";

import Link from "@/components/i18n/Link";
import Image from "next/image";
import { getCategoryNavItems, getEditorialNavItems } from "@/lib/i18n/nav";
import { useDictionary, useLocale } from "@/components/i18n/LocaleProvider";

export default function Footer() {
  const locale = useLocale();
  const d = useDictionary();

  return (
    <footer
      className="mt-auto border-t bg-surface-secondary border-border-subtle"
    >
      <div className="w-full px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center group">
              <Image src="/logo.png" alt="Roterdorn Logo" width={32} height={32} className="rounded-lg object-contain mr-3 drop-shadow-md" />
              <span className="text-xl font-black text-brand-500">
                roter
              </span>
              <span className="text-xl font-black text-text-primary">
                dorn
              </span>
            </Link>
            <p
              className="mt-3 text-sm leading-relaxed max-w-xs text-text-muted"
            >
              {d.footer.tagline}
            </p>
          </div>

          {/* Kategorien */}
          <div>
            <h3
              className="text-sm font-semibold uppercase tracking-wider mb-4 text-text-secondary"
            >
              {d.footer.categories}
            </h3>
            <ul className="space-y-2">
              {getCategoryNavItems(locale).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm transition-colors duration-200 text-text-muted hover:text-text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {getEditorialNavItems(locale).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm transition-colors duration-200 text-text-muted hover:text-text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3
              className="text-sm font-semibold uppercase tracking-wider mb-4 text-text-secondary"
            >
              {d.footer.more}
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/suche"
                  className="text-sm transition-colors duration-200 text-text-muted hover:text-text-accent"
                >
                  {d.common.search}
                </Link>
              </li>
              <li>
                <Link
                  href="/ueber-uns"
                  className="text-sm transition-colors duration-200 text-text-muted hover:text-text-accent"
                >
                  {d.common.about}
                </Link>
              </li>
              <li>
                <Link
                  href="/impressum"
                  className="text-sm transition-colors duration-200 text-text-muted hover:text-text-accent"
                >
                  {d.footer.imprint}
                </Link>
              </li>
              <li>
                <Link
                  href="/datenschutz"
                  className="text-sm transition-colors duration-200 text-text-muted hover:text-text-accent"
                >
                  {d.footer.privacy}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 border-border-subtle"
        >
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} roterdorn. {d.footer.rights}
          </p>
          <p className="text-xs text-text-muted">
            {d.footer.madeWith}
          </p>
        </div>
      </div>
    </footer>
  );
}
