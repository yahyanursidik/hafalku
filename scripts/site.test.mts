import { readFileSync } from "node:fs";
import { build } from "vite";
import { vi } from "vitest";

it("ships a lightweight 1200 × 630 social card and three matching home screen icons", () => {
  const jpg = readFileSync("public/brand/hafalan-juz-amma-share.jpg");
  expect(jpg.length).toBeLessThan(600_000);
  expect(jpg.readUInt16BE(0)).toBe(0xffd8);
  const frame = jpg.findIndex((byte, offset) => byte === 0xff && [0xc0, 0xc2].includes(jpg[offset + 1]));
  expect(frame).toBeGreaterThan(0);
  expect([jpg.readUInt16BE(frame + 7), jpg.readUInt16BE(frame + 5)]).toEqual([1200, 630]);
  for (const size of [180, 192, 512]) {
    const png = readFileSync(`public/brand/icon-${size}.png`);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size]);
  }
});

it.each([
  ["", "https://hafalku.vercel.app"],
  ["https://belajar.example/", "https://belajar.example"],
])("builds every page and the sitemap with the approved origin when VITE_SITE_URL is '%s'", async (override, origin) => {
  vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "another-alias.example");
  vi.stubEnv("VITE_SITE_URL", override);
  try {
    const output = await build({ logLevel: "silent", build: { write: false } });
    if (!("output" in output)) throw new Error("Expected a single static client build.");
    const files = new Map(output.output.flatMap((entry) =>
      entry.type === "asset" ? [[entry.fileName, String(entry.source)] as const] : []));
    const sitemap = files.get("sitemap.xml")!;
    expect(files.get("robots.txt")).toContain("Sitemap: " + origin + "/sitemap.xml");
    expect(JSON.parse(files.get("site.webmanifest")!).name).toBe("Hafalan Juz Amma");

    const paths = ["/", "/surah", "/hijaiyah", "/bermain", ...Array.from({ length: 37 }, (_, i) => "/surah/" + (78 + i))];
    const titles = new Set<string>();
    expect(sitemap.match(/<loc>/g)).toHaveLength(paths.length);
    for (const path of paths) {
      const file = path === "/" ? "index.html" : path.slice(1) + ".html";
      const head = files.get(file)!.split("</head>")[0];
      const title = head.match(/<title>(.*?)<\/title>/)?.[1];
      expect(title, file).toMatch(/Hafalan Juz Amma$/);
      titles.add(title!);
      expect(head).toContain(`rel="canonical" href="${origin}${path}"`);
      expect(head).toContain(`property="og:url" content="${origin}${path}"`);
      expect(head).toContain(`property="og:title" content="${title}"`);
      expect(head).toContain(`property="og:image" content="${origin}/brand/hafalan-juz-amma-share.jpg"`);
      expect(head).toContain(`name="twitter:title" content="${title}"`);
      expect(head).toContain('property="og:description"');
      expect(head).toContain('name="description"');
      expect(head).toContain('type="application/ld+json"');
      expect(sitemap).toContain(`<loc>${origin}${path}</loc>`);
    }
    expect(titles.size).toEqual(paths.length);
    expect(files.get("surah/112.html")).toContain("<title>Surah Al-Ikhlas | Hafalan Juz Amma</title>");
  } finally {
    vi.unstubAllEnvs();
  }
}, 15_000);
