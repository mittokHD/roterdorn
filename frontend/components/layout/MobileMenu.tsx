import Link from "@/components/i18n/Link";
import { getNavItems } from "@/lib/i18n/nav";
import { useDictionary, useLocale } from "@/components/i18n/LocaleProvider";
import NavLink from "./NavLink";
import type { AuthUser } from "@/contexts/AuthContext";

interface MobileMenuProps {
  pathname: string;
  user: AuthUser | null;
  isLoading: boolean;
  onClose: () => void;
  onLogout: () => void;
}

/**
 * MobileMenu — the full-width drawer that appears below the header on small screens.
 *
 * Receives all required state and callbacks from Header via props to keep this
 * component stateless and purely presentational. State is owned by Header because
 * the open/close toggle button also lives there.
 */
export default function MobileMenu({ pathname, user, isLoading, onClose, onLogout }: MobileMenuProps) {
  const locale = useLocale();
  const d = useDictionary();

  return (
    <nav
      className="fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-border-subtle bg-[rgba(18,18,26,0.98)] px-4 pb-8 pt-3 backdrop-blur-xl 2xl:hidden [-webkit-overflow-scrolling:touch] [touch-action:pan-y]"
      id="mobile-nav"
    >
      <div className="flex min-h-full flex-col gap-1">

        {/* Primary navigation links */}
        {getNavItems(locale).map((item) => (
          <NavLink
            key={item.href}
            href={item.href}
            icon={item.icon}
            label={item.label}
            subcategories={item.subcategories}
            isActive={pathname.startsWith(item.href)}
            variant="mobile"
            onClick={onClose}
          />
        ))}

        {/* Auth section — separated from nav by a border */}
        {!isLoading && (
          user ? (
            <>
              <Link
                href="/profil"
                className="px-4 py-2.5 rounded-lg text-sm font-medium text-text-secondary border-t border-border-subtle mt-1 pt-3"
                onClick={onClose}
              >
                {d.common.profile} ({user.username})
              </Link>
              {user.isAdmin && (
                <Link
                  href="/admin/beitraege"
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-text-accent"
                  onClick={onClose}
                >
                  Admin
                </Link>
              )}
              <button
                onClick={() => { onClose(); onLogout(); }}
                className="px-4 py-2.5 rounded-lg text-sm font-medium text-left text-text-secondary hover:text-text-primary"
              >
                {d.common.logout}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2.5 rounded-lg text-sm font-medium text-text-secondary border-t border-border-subtle mt-1 pt-3"
                onClick={onClose}
              >
                {d.common.login}
              </Link>
              <Link
                href="/registrieren"
                className="px-4 py-2.5 rounded-lg text-sm font-medium text-brand-500"
                onClick={onClose}
              >
                {d.common.register}
              </Link>
            </>
          )
        )}
      </div>
    </nav>
  );
}
