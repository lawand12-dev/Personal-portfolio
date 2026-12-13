/// <reference types="vitest/config" />
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

interface RouteMeta {
  path: string;
  title: string;
  description: string;
  robots?: string;
  ogType?: "website" | "article";
}

const SITE_ORIGIN = "https://lawandsoran.site";

const STATIC_ROUTES: RouteMeta[] = [
  {
    path: "/work",
    title: "Work — Lawand Soran — Full-Stack Developer & Founder",
    description:
      "Explore projects and products by Lawand Soran, built with React, TypeScript, Node.js, and modern full-stack tools.",
  },
  {
    path: "/about",
    title: "About — Lawand Soran — Full-Stack Developer & Founder",
    description:
      "Learn about Lawand Soran, a full-stack developer and founder turning ideas into products.",
  },
  {
    path: "/writing",
    title: "Writing — Lawand Soran — Full-Stack Developer & Founder",
    description:
      "Notes by Lawand Soran on engineering, building products, and turning ideas into software.",
  },
  {
    path: "/dev/kitchen-sink",
    title: "Design system — Lawand Soran",
    description:
      "An internal showcase of the portfolio design tokens and reusable components.",
    robots: "noindex,nofollow",
  },
];

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeHtmlText(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function unescapeXml(value: string): string {
  return value
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
}

function readArticleRoutesFromFeed(feedPath: string): RouteMeta[] {
  if (!existsSync(feedPath)) return [];
  const xml = readFileSync(feedPath, "utf8");
  const routes: RouteMeta[] = [];

  for (const match of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const item = match[1];
    const titleMatch = item.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = item.match(
      /<link>https:\/\/lawandsoran\.site(\/writing\/[^<]+)<\/link>/,
    );
    const descMatch = item.match(
      /<description>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/description>/,
    );

    if (!titleMatch || !linkMatch || !descMatch) continue;
    const rawTitle = unescapeXml(titleMatch[1].trim());
    const rawDescription = descMatch[1] ?? unescapeXml(descMatch[2].trim());

    routes.push({
      path: linkMatch[1].trim(),
      title: `${rawTitle} — Lawand Soran`,
      description: rawDescription.trim(),
      ogType: "article",
    });
  }

  return routes;
}

function replaceTag(
  html: string,
  pattern: RegExp,
  replacement: string,
  label: string,
): string {
  if (!pattern.test(html)) {
    throw new Error(`Expected HTML metadata tag not found: ${label}`);
  }
  return html.replace(pattern, replacement);
}

function applyRouteMeta(templateHtml: string, route: RouteMeta): string {
  const canonicalUrl = `${SITE_ORIGIN}${route.path}`;
  const attrTitle = escapeHtmlAttr(route.title);
  const attrDescription = escapeHtmlAttr(route.description);
  const attrCanonical = escapeHtmlAttr(canonicalUrl);
  const attrRobots = escapeHtmlAttr(route.robots ?? "index,follow");
  const ogType = route.ogType ?? "website";

  let html = templateHtml;
  html = replaceTag(
    html,
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeHtmlText(route.title)}</title>`,
    "title",
  );
  html = replaceTag(
    html,
    /<meta\s+name="description"[\s\S]*?content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${attrDescription}" />`,
    "meta[name=description]",
  );
  html = replaceTag(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${attrCanonical}" />`,
    "link[rel=canonical]",
  );
  html = replaceTag(
    html,
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
    `<meta name="robots" content="${attrRobots}" />`,
    "meta[name=robots]",
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${ogType}" />`,
    "meta[property=og:type]",
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${attrCanonical}" />`,
    "meta[property=og:url]",
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:title"[\s\S]*?content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${attrTitle}" />`,
    "meta[property=og:title]",
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:description"[\s\S]*?content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${attrDescription}" />`,
    "meta[property=og:description]",
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:title"[\s\S]*?content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${attrTitle}" />`,
    "meta[name=twitter:title]",
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:description"[\s\S]*?content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${attrDescription}" />`,
    "meta[name=twitter:description]",
  );
  return html;
}

/** Emit per-route HTML files in dist/ so Vercel cleanUrls serves route-specific canonicals before JS runs. */
function routeMetadataHtmlPlugin(): Plugin {
  let outDir = "dist";
  let isBuild = false;

  return {
    name: "route-metadata-html",
    configResolved(config) {
      outDir = config.build.outDir;
      isBuild = config.command === "build";
    },
    closeBundle() {
      if (!isBuild) return;
      const resolvedOutDir = resolve(outDir);
      const indexPath = resolve(resolvedOutDir, "index.html");
      if (!existsSync(indexPath)) return;

      const templateHtml = readFileSync(indexPath, "utf8");
      const routes = [
        ...STATIC_ROUTES,
        ...readArticleRoutesFromFeed(resolve(resolvedOutDir, "feed.xml")),
      ];

      for (const route of routes) {
        const relativePath = `${route.path.replace(/^\/+/, "")}.html`;
        const targetPath = resolve(resolvedOutDir, relativePath);
        mkdirSync(dirname(targetPath), { recursive: true });
        writeFileSync(targetPath, applyRouteMeta(templateHtml, route), "utf8");
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), routeMetadataHtmlPlugin()],
  build: {
    target: "es2022",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("motion")) return "vendor-motion";
          if (id.includes("@base-ui")) return "vendor-ui";
          if (id.includes("react-router")) return "vendor-router";
          if (id.includes("react-dom") || id.includes("/react/")) return "vendor-react";
          return "vendor";
        },
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
});
