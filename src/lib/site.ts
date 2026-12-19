import juzAmma from "../features/quran/fixtures/juz-amma.equran.json" with { type: "json" };

export const siteName = "Hafalan Juz Amma";
export const shareImage = "/brand/hafalan-juz-amma-share.jpg";

export type Page = {
  path: string;
  title: string;
  description: string;
};

const count = juzAmma.surahs.length;
const home: Page = {
  path: "/",
  title: siteName,
  description: `Ajak anak menghafal ${count} surah Juz Amma. Dengarkan bacaan qari, ikuti teks Arab dan Latin, lalu beri jeda agar anak bisa menirukan tiap ayat.`,
};

export const pages: Page[] = [
  home,
  {
    path: "/surah",
    title: `Daftar ${count} Surah | ${siteName}`,
    description: `Pilih dari ${count} surah Juz Amma, mulai dari An-Naba’ hingga An-Nas. Dengarkan ayat pertama atau pilih surah pendek untuk mulai menghafal.`,
  },
  {
    path: "/hijaiyah",
    title: `Belajar Huruf Hijaiyah | ${siteName}`,
    description: "Kenalkan huruf hijaiyah kepada anak lewat kartu bersuara. Ketuk huruf untuk mendengar namanya, lalu perhatikan bentuk dan letak titiknya.",
  },
  {
    path: "/bermain",
    title: `Tebak Gambar dan Huruf | ${siteName}`,
    description: "Dengarkan bunyi dan pilih gambar atau huruf hijaiyah yang cocok. Anak juga bisa berlatih mengucapkan kata bahasa Indonesia suku demi suku.",
  },
  ...juzAmma.surahs.map(({ number, name, meaning, verses }) => ({
    path: `/surah/${number}`,
    title: `Surah ${name} | ${siteName}`,
    description: `Hafalkan ${verses.length} ayat Surah ${name} (${meaning}). Ikuti bacaan qari dengan teks Arab, Latin, dan terjemahan Indonesia. Ulangi ayat sesuai kebutuhan.`,
  })),
];

// Ayah ranges, playback settings and game modes share their parent page's canonical URL.
export function pageFor(url: string) {
  const path = url.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  return pages.find((page) => page.path === path) ?? home;
}

export function pageMetadata({ path, title, description }: Page, origin: string) {
  const canonical = origin + path;
  const image = origin + shareImage;
  const alt = `Logo ${siteName} di atas perbukitan hijau dengan masjid di sisi kiri`;
  const websiteId = origin + "/#website";
  return {
    title,
    canonical,
    name: {
      description,
      "application-name": siteName,
      "apple-mobile-web-app-title": siteName,
      robots: "index, follow, max-image-preview:large",
      "twitter:card": "summary_large_image",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": image,
      "twitter:image:alt": alt,
    },
    property: {
      "og:type": "website",
      "og:locale": "id_ID",
      "og:site_name": siteName,
      "og:title": title,
      "og:description": description,
      "og:url": canonical,
      "og:image": image,
      "og:image:secure_url": image,
      "og:image:type": "image/jpeg",
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:alt": alt,
    },
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": websiteId,
          name: siteName,
          url: origin + "/",
          inLanguage: "id-ID",
        },
        {
          "@type": "WebPage",
          name: title,
          url: canonical,
          description,
          image,
          inLanguage: "id-ID",
          isPartOf: { "@id": websiteId },
        },
      ],
    }).replaceAll("<", "\\u003c"),
  };
}
