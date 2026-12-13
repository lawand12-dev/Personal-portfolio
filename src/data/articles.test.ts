import { describe, expect, it } from "vitest";
import { getAdjacentArticles, getArticleBySlug, getArticles } from "./articles";
import { getArticleSummaries } from "./articleMeta";

describe("articles data accessors", () => {
  it("returns published articles with non-empty metadata", () => {
    const list = getArticles();
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThan(0);

    const first = list[0];
    expect(first.slug).toBeDefined();
    expect(first.title).toBeDefined();
    expect(first.sections.length).toBeGreaterThan(0);
    expect(first.formattedDate).toBeDefined();
    expect(first.readTime).toMatch(/\d+ min read/);
  });

  it("finds article by its exact slug", () => {
    const slug = "why-smart-ai-models-still-write-like-bots";
    const article = getArticleBySlug(slug);
    expect(article).toBeDefined();
    expect(article?.title).toContain("Why smart AI models still write like bots");
  });

  it("returns undefined for non-existent slug", () => {
    const article = getArticleBySlug("does-not-exist-slug");
    expect(article).toBeUndefined();
  });

  it("keeps articleMeta summaries in sync with full articles", () => {
    const summaries = getArticleSummaries();
    const full = getArticles();
    expect(summaries.map((s) => s.slug)).toEqual(full.map((a) => a.slug));
    for (const summary of summaries) {
      const article = full.find((a) => a.slug === summary.slug);
      expect(article).toBeDefined();
      expect(summary.title).toBe(article?.title);
      expect(summary.date).toBe(article?.date);
      expect(summary.formattedDate).toBe(article?.formattedDate);
      expect(summary.readTime).toBe(article?.readTime);
      expect(summary.summary).toBe(article?.summary);
    }
  });

  it("returns adjacent articles correctly", () => {
    const slug = "why-smart-ai-models-still-write-like-bots";
    const adjacent = getAdjacentArticles(slug);
    expect(adjacent).toBeDefined();
    expect(typeof adjacent).toBe("object");

    const nonExistent = getAdjacentArticles("invalid-slug");
    expect(nonExistent).toEqual({});
  });
});
