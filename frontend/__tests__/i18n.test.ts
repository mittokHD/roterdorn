import { describe, it, expect } from "vitest";
import { localizeHref, stripLocale, toLocale } from "@/lib/i18n";
import { parseComment } from "@/lib/schemas";
import { formatDate } from "@/lib/utils";

describe("localizeHref", () => {
  it("leaves German paths unchanged", () => {
    expect(localizeHref("/buch", "de")).toBe("/buch");
  });

  it("prefixes English paths", () => {
    expect(localizeHref("/", "en")).toBe("/en");
    expect(localizeHref("/?q=a", "en")).toBe("/en?q=a");
    expect(localizeHref("/buch/a#kommentare", "en")).toBe("/en/buch/a#kommentare");
  });

  it("does not prefix external, admin and API addresses", () => {
    for (const href of ["https://example.com", "//example.com", "#top", "/admin/beitraege", "/api/search"]) {
      expect(localizeHref(href, "en")).toBe(href);
    }
  });
});

describe("stripLocale", () => {
  it("removes only a language segment", () => {
    expect(stripLocale("/de/buch")).toBe("/buch");
    expect(stripLocale("/en")).toBe("/");
    expect(stripLocale("/event")).toBe("/event");
  });
});

describe("locale dependent output", () => {
  it("falls back to German", () => {
    expect(toLocale("fr")).toBe("de");
  });

  it("formats dates and validation messages in English", () => {
    expect(formatDate("2026-05-08T00:00:00.000Z", undefined, "en")).toBe("8 May 2026");
    expect(parseComment({ text: "a", rezensionId: "abc" }, "en").errors[0].message).toBe(
      "The comment must be at least 3 characters long.",
    );
  });
});
