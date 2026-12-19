import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { vi } from "vitest";
import { AppRoutes } from "./AppRoutes";
import { getSurah } from "../features/quran/fixtures";

function start() {
  render(<MemoryRouter><AppRoutes /></MemoryRouter>);
  return userEvent.setup();
}

const button = (name: string) => screen.getByRole("button", { name });
const link = (name: string) => screen.getByRole("link", { name });

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

it("updates the title, canonical URL and social tags as the child switches pages", async () => {
  const original = document.head.innerHTML;
  document.head.innerHTML = `
    <link rel="canonical" href="https://belajar.example/" />
    <meta name="description" /><meta property="og:description" />
    <meta property="og:title" /><meta property="og:url" /><meta name="twitter:title" />
    <script type="application/ld+json" id="page-schema"></script>`;
  try {
    const user = start();
    expect(document.title).toBe("Hafalan Juz Amma");
    await user.click(link("Mulai Al-Ikhlas"));
    await user.click(button("2 ayat"));
    const url = "https://belajar.example/surah/112";
    expect(document.title).toBe("Surah Al-Ikhlas | Hafalan Juz Amma");
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute("href", url);
    expect(document.querySelector('meta[property="og:url"]')).toHaveAttribute("content", url);
    expect(document.querySelector('meta[property="og:title"]')).toHaveAttribute("content", document.title);
    expect(document.querySelector('meta[name="twitter:title"]')).toHaveAttribute("content", document.title);
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toContain("4 ayat Surah Al-Ikhlas");
    const schema = JSON.parse(document.getElementById("page-schema")!.textContent!);
    expect(schema["@graph"][1].url).toBe(url);
    await user.click(link("Hijaiyah"));
    expect(document.title).toBe("Belajar Huruf Hijaiyah | Hafalan Juz Amma");
    expect(document.querySelectorAll('meta[property="og:title"]')).toHaveLength(1);
    expect(document.querySelector('meta[property="og:url"]')).toHaveAttribute("content", "https://belajar.example/hijaiyah");
  } finally {
    document.head.innerHTML = original;
  }
});

it("resumes the last ayah, keeps every source character in focus mode and can erase the bookmark", async () => {
  const user = start();
  await user.click(link("Mulai Al-Ikhlas"));
  await user.click(button("Berikutnya"));
  await user.click(link("Beranda"));
  expect(screen.getByText(/lanjut dari ayat 2/)).toBeVisible();
  await user.click(link("Lanjut Al-Ikhlas"));
  await user.click(button("Mode fokus"));
  const verse = getSurah(112)!.verses[1];
  expect(screen.getByLabelText("Ayat 2").textContent).toBe(verse.arabic);
  await user.click(button("Keluar fokus"));
  expect(screen.getByText(verse.transliteration!)).toBeVisible();
  await user.click(link("Beranda"));
  await user.click(screen.getByText("Untuk orang tua dan guru"));
  await user.click(button("Hapus penanda ayat"));
  expect(link("Mulai Al-Ikhlas")).toBeVisible();
  expect(localStorage.length).toBe(0);
});

it("stops other sounds and restricts the preview to the first ayah", async () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play");
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause");
  const user = start();
  expect(play).not.toHaveBeenCalled();
  await user.click(button("Panduan"));
  expect((play.mock.instances[0] as HTMLAudioElement).src).toContain("/audio/id/beranda.mp3");
  await user.click(button("Dengar ayat pertama Al-Ikhlas"));
  expect(pause).toHaveBeenCalledOnce();
  const clip = getSurah(112)!.verses[0].audio!;
  const audio = play.mock.instances.at(-1) as HTMLAudioElement;
  expect(audio.src).toBe(clip.source);
  audio.currentTime = clip.endMs / 1000;
  fireEvent.timeUpdate(audio);
  expect(pause).toHaveBeenCalledTimes(2);
  expect(button("Dengar ayat pertama Al-Ikhlas")).toBeVisible();
  await user.click(link("Mulai Al-Ikhlas"));
  await user.click(button("Dengar"));
  await user.click(button("Panduan"));
  expect(button("Dengar")).toBeVisible();
  await user.click(link("Hijaiyah"));
  await user.click(button("Pelajari Ba"));
  expect((play.mock.instances.at(-1) as HTMLAudioElement).src).toContain("/huruf/ba.mp3");
});

it("offers a short list and lets the child end a lesson", async () => {
  const user = start();
  await user.click(link("Surah"));
  await user.click(button("3–7 ayat"));
  expect(screen.queryByRole("link", { name: /An-Naba/ })).not.toBeInTheDocument();
  await user.click(link("Buka Al-Ikhlas, 4 ayat"));
  for (let i = 0; i < 3; i++) await user.click(button("Berikutnya"));
  await user.click(button("Selesai"));
  expect(screen.getByRole("heading", { name: "Selesai berlatih!" })).toBeVisible();
  expect(screen.getByRole("main").querySelector("img")).toHaveAttribute("src", "/brand/logo-hafalan-juz-amma.png");
  expect(screen.queryByTestId("quran-audio")).not.toBeInTheDocument();
  expect(localStorage.length).toBe(0);
  await user.click(button("Dari awal"));
  expect(screen.getByLabelText("Ayat 1")).toBeVisible();
});

it("resumes the saved two-verse range and resets from the last group", async () => {
  const user = start();
  await user.click(link("Mulai Al-Ikhlas"));
  await user.click(button("2 ayat"));
  expect(screen.getByText("Ayat 1–2 dari 4")).toBeVisible();
  await user.click(button("Berikutnya"));
  expect(screen.getByText("Ayat 3–4 dari 4")).toBeVisible();
  await user.click(link("Beranda"));
  expect(screen.getByText(/lanjut dari ayat 3–4/)).toBeVisible();
  expect(link("Lanjut Al-Ikhlas")).toHaveAttribute("href", "/surah/112?ayat=3&jumlah=2");
  await user.click(link("Lanjut Al-Ikhlas"));
  expect(button("2 ayat")).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText("Ayat 3–4 dari 4")).toBeVisible();
  await user.click(button("Selesai"));
  expect(localStorage.length).toBe(0);
  await user.click(button("Dari awal"));
  expect(screen.getByText("Ayat 1–2 dari 4")).toBeVisible();
  expect(button("Sebelumnya")).toBeDisabled();
});

it("opens older bookmarks at their exact verse with the original single-verse mode", async () => {
  localStorage.setItem("hafalku.terakhir", JSON.stringify([78, 4]));
  const user = start();
  await user.click(link("Lanjut An-Naba'"));
  expect(screen.getByText("Ayat 4 dari 40")).toBeVisible();
  expect(button("1 ayat")).toHaveAttribute("aria-pressed", "true");
  expect(screen.getAllByRole("region", { name: /^Ayat / })).toHaveLength(1);
});

it("resumes full and custom lessons from home and forgets them on completion", async () => {
  const user = start();
  await user.click(link("Mulai Al-Ikhlas"));
  await user.click(button("Surah penuh"));
  await user.click(link("Beranda"));
  expect(screen.getByText("Dengarkan satu surah penuh.")).toBeVisible();
  expect(link("Lanjut Al-Ikhlas")).toHaveAttribute("href", "/surah/112?mode=surah");
  await user.click(link("Lanjut Al-Ikhlas"));
  expect(button("Surah penuh")).toHaveAttribute("aria-pressed", "true");
  await user.click(button("Pilih ayat"));
  await user.selectOptions(screen.getByRole("combobox", { name: "Dari ayat" }), "2");
  await user.selectOptions(screen.getByRole("combobox", { name: "Sampai ayat" }), "3");
  await user.click(button("Terapkan"));
  await user.click(link("Beranda"));
  expect(link("Lanjut Al-Ikhlas")).toHaveAttribute("href", "/surah/112?dari=2&sampai=3");
  await user.click(link("Lanjut Al-Ikhlas"));
  expect(button("Pilih ayat")).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText("Ayat 2–3 dari 4")).toBeVisible();
  await user.click(button("Selesai"));
  await user.click(link("Ke beranda"));
  expect(link("Mulai Al-Ikhlas")).toHaveAttribute("href", "/surah/112");
  expect(localStorage.length).toBe(0);
});
