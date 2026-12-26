import { describe, it, expect } from "vitest";
import { sanitizeHtml } from "@/lib/sanitize";
import { renderReviewHtml } from "@/lib/review-html";
import { buildReviewJsonLd } from "@/lib/utils";
import { isAdminUser } from "@/lib/admin-auth";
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

  it("keeps formatting, links and images", () => {
    const html = '<h2>T</h2><p><strong>a</strong> <a href="https://example.com">l</a></p><img src="/uploads/a.jpg" alt="a" />';
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("secures links with target", () => {
    expect(sanitizeHtml('<a href="/a" target="_blank">x</a>')).toContain('rel="noopener noreferrer"');
  });
});

describe("renderReviewHtml", () => {
  it("embeds YouTube links, also with several parameters", () => {
    const html = renderReviewHtml("<p>https://www.youtube.com/watch?feature=x&v=abcdefghijk</p>");
    expect(html).toContain("youtube-nocookie.com/embed/abcdefghijk");
  });

  it("converts WordPress captions", () => {
    const html = renderReviewHtml('[caption align="alignleft" width="200"]<img src="/a.jpg"> Text[/caption]');
    expect(html).toContain('<figure class="wp-caption alignleft" style="max-width:200px">');
    expect(html).toContain("<figcaption>Text</figcaption>");
  });
});

describe("buildReviewJsonLd", () => {
  it("does not allow a closing script tag", () => {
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

describe("isAdminUser", () => {
  it("accepts only the role with the type admin", () => {
    expect(isAdminUser({ role: { id: 1, name: "Admin", type: "admin" } })).toBe(true);
    expect(isAdminUser({ role: { id: 2, name: "Admin", type: "authenticated" } })).toBe(false);
    expect(isAdminUser({ role: { id: 3, name: "x", type: "no_admin" } })).toBe(false);
    expect(isAdminUser({ role: null })).toBe(false);
  });
});

describe("Rate Limiting", () => {
  it("takes the proxy's entry, not the freely chosen first one", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2" }))).toBe("2.2.2.2");
  });

  it("blocks after the limit", () => {
    expect(checkRateLimit("t", 1).allowed).toBe(true);
    expect(checkRateLimit("t", 1).allowed).toBe(false);
  });
});
