// WordPress speichert Absätze als Leerzeilen; das Frontend erwartet HTML.

const BLOCK_TAGS = "address|article|aside|blockquote|div|figure|figcaption|footer|form|h[1-6]|header|hr|main|nav|ol|p|pre|section|table|ul";

export function wpAutop(value) {
  const normalized = String(value || "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!normalized) return "";
  if (/<p[\s>]/i.test(normalized)) return normalized;

  const startsWithBlockTag = new RegExp(`^\\s*<(?:${BLOCK_TAGS})(?:\\s|>|/)`, "i");

  return normalized
    .replace(new RegExp(`(<(?:${BLOCK_TAGS})(?:\\s|>|/))`, "gi"), "\n\n$1")
    .replace(new RegExp(`(</(?:${BLOCK_TAGS})>)`, "gi"), "$1\n\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => (startsWithBlockTag.test(block) ? block : `<p>${block.replace(/\n/g, "<br />\n")}</p>`))
    .join("\n\n");
}
