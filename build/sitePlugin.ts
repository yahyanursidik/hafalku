import type { Plugin } from "vite";
import juzAmma from "../src/features/quran/fixtures/juz-amma.equran.json" with { type: "json" };
import { type Page, pageFor, pageMetadata, pages, siteName } from "../src/lib/site.ts";

function publicOrigin(override?: string) {
  const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL || "hafalku.vercel.app";
  const url = new URL(override?.trim() || "https://" + productionDomain);
  if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
    throw new Error("VITE_SITE_URL harus berupa alamat HTTPS tanpa jalur, parameter, atau kredensial.");
  }
  return url.origin;
}

function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function readingView(page: Page) {
  let content = "";
  if (page.path === "/surah") {
    content = "<ul>" + juzAmma.surahs.map(({ number, name }) =>
      `<li><a href="/surah/${number}">${escapeHtml(name)}</a></li>`).join("") + "</ul>";
  } else {
    const surah = juzAmma.surahs.find(({ number }) => page.path === "/surah/" + number);
    if (surah) {
      content = "<ol>" + surah.verses.map(({ arabic, transliteration, translation }) =>
        `<li><p lang="ar" dir="rtl">${escapeHtml(arabic)}</p><p>${escapeHtml(transliteration)}</p><p>${escapeHtml(translation)}</p></li>`
      ).join("") + "</ol>";
    }
  }
  return `<noscript><main class="wrap">
    <nav><a href="/">Beranda</a> · <a href="/surah">Surah</a> · <a href="/hijaiyah">Hijaiyah</a> · <a href="/bermain">Bermain</a></nav>
    <h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.description)}</p>
    <p>Aktifkan JavaScript untuk mendengarkan bacaan dan bermain.</p>${content}
  </main></noscript>`;
}

export function renderPage(html: string, page: Page, origin: string) {
  const meta = pageMetadata(page, origin);
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    ...(["name", "property"] as const).flatMap((attribute) =>
      Object.entries(meta[attribute]).map(([key, value]) =>
        `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`)),
    `<script type="application/ld+json" id="page-schema">${meta.schema}</script>`,
  ];
  return html
    .replace(/<title>[^<]*<\/title>/, () => tags.join("\n    "))
    .replace("</body>", () => readingView(page) + "\n  </body>");
}

function publicFiles(origin: string) {
  const urls = pages.map(({ path }) => `  <url><loc>${escapeHtml(origin + path)}</loc></url>`).join("\n");
  return new Map([
    ["/robots.txt", {
      type: "text/plain",
      body: `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`,
    }],
    ["/sitemap.xml", {
      type: "application/xml",
      body: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    }],
    ["/site.webmanifest", {
      type: "application/manifest+json",
      body: JSON.stringify({
        name: siteName,
        short_name: siteName,
        description: pageFor("/").description,
        lang: "id-ID",
        start_url: "/",
        display: "standalone",
        background_color: "#fffdf6",
        theme_color: "#fffdf6",
        icons: [192, 512].map((size) => ({
          src: `/brand/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png",
        })),
      }, null, 2),
    }],
  ]);
}

// Crawlers receive a complete head for each public path without running React.
export function sitePlugin(): Plugin {
  let origin: string;
  return {
    name: "juz-amma-pages",
    enforce: "post",
    configResolved(config) {
      origin = publicOrigin(config.env.VITE_SITE_URL);
    },
    configureServer(server) {
      const files = publicFiles(origin);
      server.middlewares.use((request, response, next) => {
        const file = files.get(request.url?.split("?")[0] ?? "");
        if (!file) return next();
        response.setHeader("Content-Type", file.type + "; charset=utf-8");
        response.end(file.body);
      });
    },
    transformIndexHtml: {
      order: "post",
      handler(html, context) {
        if (context.server) return renderPage(html, pageFor(context.originalUrl ?? context.path), origin);
      },
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset") this.error("Berkas index.html tidak ditemukan.");
        const template = String(index.source);
        for (const page of pages) {
          const source = renderPage(template, page, origin);
          if (page.path === "/") index.source = source;
          else this.emitFile({ type: "asset", fileName: page.path.slice(1) + ".html", source });
        }
        for (const [path, file] of publicFiles(origin)) {
          this.emitFile({ type: "asset", fileName: path.slice(1), source: file.body });
        }
      },
    },
  };
}
