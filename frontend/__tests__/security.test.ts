import { describe, it, expect } from "vitest";
import { sanitizeHtml } from "@/lib/sanitize";
import { renderReviewHtml } from "@/lib/review-html";
import { buildReviewJsonLd } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

describe("sanitizeHtml", () => {
  it.each([
    "<script>alert(1)</script>",
    "<img/onerror=alert(1) src=x>",
    "<svg/onload=alert(1)>",
    '<a href="&#106;avascript:alert(1)">x</a>',
    '<a href=" javascript:alert(1)">x</a>',
    '<form action="/x"><button formaction="/y">x</button></form>',
    '<iframe src="https://example.com"></iframe>',
    '<meta http-equiv="refresh" content="0;url=//example.com">',
    '<p style="background:url(//example.com)">x</p>',
    '<img src="data:text/html;base64,PHNjcmlwdD4=">',
  ])("entfernt %s", (input) => {
    expect(sanitizeHtml(input)).not.toMatch(/script|onerror|onload|alert|<form|<button|<iframe|<meta|url\(|data:/i);
  });

  it("behält Formatierung, Links und Bilder", () => {
    const html = '<h2>T</h2><p><strong>a</strong> <a href="https://example.com">l</a></p><img src="/uploads/a.jpg" alt="a" />';
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("sichert Links mit target ab", () => {
    expect(sanitizeHtml('<a href="/a" target="_blank">x</a>')).toContain('rel="noopener noreferrer"');
  });
});

describe("renderReviewHtml", () => {
  it("bettet YouTube-Links ein, auch mit mehreren Parametern", () => {
    const html = renderReviewHtml("<p>https://www.youtube.com/watch?feature=x&v=abcdefghijk</p>");
    expect(html).toContain("youtube-nocookie.com/embed/abcdefghijk");
  });

  it("wandelt WordPress-Bildunterschriften um", () => {
    const html = renderReviewHtml('[caption align="alignleft" width="200"]<img src="/a.jpg"> Text[/caption]');
    expect(html).toContain('<figure class="wp-caption alignleft" style="max-width:200px">');
    expect(html).toContain("<figcaption>Text</figcaption>");
  });
});

describe("buildReviewJsonLd", () => {
  it("lässt kein schließendes Script-Tag zu", () => {
    const json = buildReviewJsonLd({
      title: "</script><script>alert(1)</script>",
      rating: 8,
      authorName: "a",
      publishedAt: "2026-01-01",
    });
    expect(json).not.toContain("<");
    expect(JSON.parse(json).itemReviewed.name).toContain("</script>");
  });
});

describe("Rate Limiting", () => {
  it("nimmt den Eintrag des Proxys, nicht den frei wählbaren ersten", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2" }))).toBe("2.2.2.2");
  });

  it("sperrt nach dem Limit", () => {
    expect(checkRateLimit("t", 1).allowed).toBe(true);
    expect(checkRateLimit("t", 1).allowed).toBe(false);
  });
});
