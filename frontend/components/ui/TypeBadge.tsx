import type { RezensionType } from "@/lib/types";
import { TYPE_META } from "@/lib/constants";
import { DEFAULT_LOCALE, getDictionary, type Locale } from "@/lib/i18n";

interface TypeBadgeProps {
  type: RezensionType;
  size?: "sm" | "md";
  locale?: Locale;
}

export default function TypeBadge({ type, size = "md", locale = DEFAULT_LOCALE }: TypeBadgeProps) {
  const meta = TYPE_META[type];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium border ${
        size === "sm" ? "text-xs px-2.5 py-0.5" : "text-sm px-3 py-1"
      } ${meta.className}`}
    >
      <span>{meta.icon}</span>
      {getDictionary(locale).types[type].label}
    </span>
  );
}
