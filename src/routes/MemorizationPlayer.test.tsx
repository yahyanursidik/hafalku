import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, expect, vi } from "vitest";
import { getSurah } from "../features/quran/fixtures";
import { MemorizationPlayer } from "./MemorizationPlayer";

const ikhlasFirstVerse = getSurah(112)?.verses[0];

function renderPlayer(path = "/surah/112") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes><Route path="/surah/:surahNumber" element={<MemorizationPlayer />} /></Routes>
    </MemoryRouter>,
  );
}

describe("MemorizationPlayer", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  const button = (name: string) => screen.getByRole("button", { name });
  const field = (name: string) => screen.getByRole("combobox", { name });

  it("holds the full ayah for the child, then repeats it before moving through a custom selection", async () => {
    const user = userEvent.setup();
    renderPlayer("/surah/112?dari=2&sampai=3");
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    const play = vi.spyOn(audio, "play");
    await user.selectOptions(field("Tiap ayat"), "2");
    await user.selectOptions(field("Jeda meniru"), "manual");
    expect(play).not.toHaveBeenCalled();
    await user.click(button("Dengar"));
    for (const [i, ayah] of [2, 2, 3, 3].entries()) {
      const { startMs, endMs } = getSurah(112)!.verses[ayah - 1].audio!;
      const verse = screen.getByLabelText("Ayat " + ayah);
      expect(audio.currentTime).toBe(startMs / 1000);
      fireEvent.playing(audio);
      audio.currentTime = startMs / 1000 + .5;
      fireEvent.timeUpdate(audio);
      expect(verse.querySelectorAll('[data-phase="now"]')).toHaveLength(2);
      audio.currentTime = endMs / 1000;
      fireEvent.timeUpdate(audio);
      expect(verse).toHaveAttribute("data-imitating", "true");
      expect(verse.querySelector('[data-phase="now"]')).toBeNull();
      expect(screen.getByText("Giliranmu!")).toBeVisible();
      expect(screen.queryByRole("button", { name: "Jeda hitung mundur" })).toBeNull();
      expect(play).toHaveBeenCalledTimes(i + 1);
      await user.click(button(i === 3 ? "Sudah" : "Lanjut"));
      expect(verse).not.toHaveAttribute("data-imitating");
    }
    expect(play).toHaveBeenCalledTimes(4);
    expect(button("Dengar lagi")).toBeVisible();
  });

  it("lets a child hold the timer, switch ranges, and keep the same pace without autoplay", async () => {
    const user = userEvent.setup();
    renderPlayer("/surah/112?mode=surah");
    const play = vi.spyOn(HTMLMediaElement.prototype, "play");
    await user.selectOptions(field("Tiap ayat"), "3");
    await user.selectOptions(field("Jeda meniru"), "10");
    await user.click(button("Dengar"));
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    audio.currentTime = 5.673;
    fireEvent.timeUpdate(audio);
    await user.click(button("Jeda hitung mundur"));
    expect(button("Lanjutkan hitung mundur")).toHaveTextContent("10 dtk");
    await user.click(button("Lanjutkan hitung mundur"));
    await user.click(button("Pilih ayat"));
    await user.click(button("Batal"));
    expect(button("Lanjutkan hitung mundur")).toBeVisible();
    await user.click(button("Ayat berikutnya"));
    expect(audio.currentTime).toBe(6.211);
    expect(button("Dengar")).toBeVisible();
    await user.click(button("2 ayat"));
    expect(field("Tiap ayat")).toHaveValue("3");
    expect(field("Jeda meniru")).toHaveValue("10");
    expect(play).toHaveBeenCalledOnce();
  });

  it("uses the single-ayah count only once, even after a group with multiple rounds", async () => {
    const user = userEvent.setup();
    renderPlayer("/surah/112?jumlah=2");
    await user.click(button("Ulangi 3 kali"));
    await user.click(button("1 ayat"));
    await user.click(button("Ulangi 2 kali"));
    await user.selectOptions(field("Jeda meniru"), "ayah");
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    const play = vi.spyOn(audio, "play");
    await user.click(button("Dengar"));
    for (const name of ["Lanjut", "Sudah"]) {
      audio.currentTime = 5.673;
      fireEvent.timeUpdate(audio);
      expect(button("Jeda hitung mundur")).toHaveTextContent("6 dtk");
      await user.click(button(name));
    }
    expect(play).toHaveBeenCalledTimes(2);
    expect(button("Dengar lagi")).toBeVisible();
    await user.click(button("Berikutnya"));
    expect(button("Ulangi 2 kali")).toHaveAttribute("aria-pressed", "true");
    expect(field("Jeda meniru")).toHaveValue("ayah");
  });

  it("keeps the last short group in the loop and clears its cursor when settings change", async () => {
    const user = userEvent.setup();
    renderPlayer("/surah/112?jumlah=3");
    await user.selectOptions(field("Tiap ayat"), "2");
    await user.click(button("Ulangi 3 kali"));
    await user.click(button("Berikutnya"));
    expect(screen.getByText("Ayat 4 dari 4")).toBeVisible();
    expect(field("Tiap ayat")).toHaveValue("2");
    expect(button("Ulangi 3 kali")).toHaveAttribute("aria-pressed", "true");
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    const play = vi.spyOn(audio, "play");
    await user.click(button("Dengar"));
    fireEvent.playing(audio);
    audio.currentTime = 18;
    fireEvent.timeUpdate(audio);
    expect(screen.getByLabelText("Ayat 4")).toHaveAttribute("aria-current", "true");
    await user.selectOptions(field("Jeda meniru"), "5");
    fireEvent.seeked(audio);
    expect(screen.getByLabelText("Ayat 4")).not.toHaveAttribute("aria-current");
    expect(button("Dengar")).toBeVisible();
    expect(play).toHaveBeenCalledOnce();
  });

  it("listens from the first to the last ayah, including after switching from another group", async () => {
    const user = userEvent.setup();
    renderPlayer("/surah/112?ayat=3&jumlah=2");
    const play = vi.spyOn(HTMLMediaElement.prototype, "play");
    await user.click(button("Ulangi 10 kali"));
    await user.click(button("Surah penuh"));
    expect(button("Ulangi 1 kali")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Semua 4 ayat")).toBeVisible();
    expect(screen.getAllByRole("region", { name: /^Ayat / })).toHaveLength(4);
    expect(play).not.toHaveBeenCalled();
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    await user.click(button("Dengar"));
    expect(audio.currentTime).toBe(0);
    fireEvent.playing(audio);
    audio.currentTime = 18;
    fireEvent.timeUpdate(audio);
    expect(screen.getByLabelText("Ayat 4")).toHaveAttribute("aria-current", "true");
    expect(button("Ayat berikutnya")).toBeDisabled();
    expect(button("Jeda")).toBeVisible();
    audio.currentTime = 25.234;
    fireEvent.timeUpdate(audio);
    expect(play).toHaveBeenCalledOnce();
    await user.click(button("Dengar lagi"));
    expect(audio.currentTime).toBe(0);
    expect(button("Ayat sebelumnya")).toBeDisabled();
  });

  it("previews a draft, allows cancellation and applies only the requested inclusive range", async () => {
    const user = userEvent.setup();
    renderPlayer("/surah/78");
    const play = vi.spyOn(HTMLMediaElement.prototype, "play");
    await user.click(button("Pilih ayat"));
    expect(field("Dari ayat")).toHaveFocus();
    await user.selectOptions(field("Dari ayat"), "3");
    expect(field("Sampai ayat")).toHaveValue("3");
    expect(screen.getByText("Ayat 3 saja")).toBeVisible();
    await user.selectOptions(field("Sampai ayat"), "7");
    expect(screen.getByText("5 ayat untuk dihafalkan")).toBeVisible();
    await user.click(button("Terapkan"));
    expect(play).not.toHaveBeenCalled();
    expect(button("Pilih ayat")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Ayat 3–7 dari 40")).toBeVisible();
    expect(screen.getAllByRole("region", { name: /^Ayat / })).toHaveLength(5);
    expect(screen.queryByLabelText("Ayat 2")).toBeNull();
    expect(screen.queryByLabelText("Ayat 8")).toBeNull();
    await user.click(button("Pilih ayat"));
    expect(field("Dari ayat")).toHaveValue("3");
    expect(field("Sampai ayat")).toHaveValue("7");
    await user.selectOptions(field("Dari ayat"), "40");
    expect(field("Sampai ayat")).toHaveValue("40");
    await user.keyboard("{Escape}");
    expect(button("Pilih ayat")).toHaveFocus();
    expect(screen.getByText("Ayat 3–7 dari 40")).toBeVisible();
  });

  it("never seeks outside the selection and restarts each repetition at the chosen ayah", async () => {
    const user = userEvent.setup();
    renderPlayer("/surah/112?dari=2&sampai=3");
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    const play = vi.spyOn(HTMLMediaElement.prototype, "play");
    expect(button("Ayat sebelumnya")).toBeDisabled();
    await user.click(button("Ayat berikutnya"));
    expect(audio.currentTime).toBe(11.129);
    expect(button("Ayat berikutnya")).toBeDisabled();
    expect(play).not.toHaveBeenCalled();
    await user.click(button("Ayat sebelumnya"));
    await user.click(button("Ulangi 3 kali"));
    await user.click(button("Dengar"));
    for (let round = 1; round <= 3; round++) {
      expect(audio.currentTime).toBe(6.211);
      fireEvent.playing(audio);
      expect(button("Ayat sebelumnya")).toBeDisabled();
      expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");
      audio.currentTime = 12;
      fireEvent.timeUpdate(audio);
      expect(button("Ayat berikutnya")).toBeDisabled();
      expect(screen.getByLabelText("Ayat 3").querySelectorAll('[data-phase="now"]')).toHaveLength(2);
      await act(async () => {
        audio.currentTime = 16.729;
        fireEvent.timeUpdate(audio);
      });
    }
    expect(play).toHaveBeenCalledTimes(3);
    expect(button("Dengar lagi")).toBeVisible();
    await user.click(button("Selesai"));
    expect(screen.getByText(/berlatih Al-Ikhlas ayat 2–3/)).toBeVisible();
    await user.click(button("Dari awal"));
    expect(screen.getByText("Ayat 2–3 dari 4")).toBeVisible();
    expect((screen.getByTestId("quran-audio") as HTMLAudioElement).currentTime).toBe(6.211);
  });

  it("keeps single-ayah selections valid and recovers invalid links without playing a different verse", async () => {
    const user = userEvent.setup();
    renderPlayer("/surah/112?dari=3&sampai=1");
    expect(screen.getByRole("alert")).toBeVisible();
    expect(screen.queryByTestId("quran-audio")).toBeNull();
    expect(localStorage.length).toBe(0);
    await user.click(button("Pilih ayat"));
    await user.selectOptions(field("Dari ayat"), "4");
    await user.click(button("Terapkan"));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByLabelText("Ayat 4")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Ayat berikutnya" })).toBeNull();
    expect((screen.getByTestId("quran-audio") as HTMLAudioElement).currentTime).toBe(16.929);
  });

  it("follows one ayah at a time, keeps the pause between ayahs and repeats the complete pair", async () => {
    const user = userEvent.setup();
    const { container } = renderPlayer();
    const play = vi.spyOn(HTMLMediaElement.prototype, "play");
    await user.click(screen.getByRole("button", { name: "2 ayat" }));
    expect(play).not.toHaveBeenCalled();
    const [first, second] = getSurah(112)!.verses;
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    const active = () => container.querySelector('[aria-current="true"]');
    await user.click(screen.getByRole("button", { name: "Ulangi 3 kali" }));
    await user.click(screen.getByRole("button", { name: "Dengar" }));
    for (let pass = 1; pass <= 3; pass++) {
      expect(screen.getByText("Putaran " + pass + " dari 3")).toBeVisible();
      expect(screen.getByRole("button", { name: "Jeda" })).toHaveTextContent(pass + "/3");
      expect(audio.currentTime).toBe(0);
      fireEvent.playing(audio);
      expect(active()).toBe(screen.getByLabelText("Ayat 1"));
      audio.currentTime = first.audio!.endMs / 1000;
      fireEvent.timeUpdate(audio);
      expect(active()).toBeNull();
      expect(play).toHaveBeenCalledTimes(pass);
      audio.currentTime = 7;
      fireEvent.timeUpdate(audio);
      expect(active()).toBe(screen.getByLabelText("Ayat 2"));
      expect(container.querySelectorAll('[data-phase="now"]')).toHaveLength(2);
      expect(active()?.querySelector('[dir="rtl"]')?.textContent).toBe(second.arabic);
      expect(active()?.querySelector('[dir="ltr"]')?.textContent).toBe(second.transliteration);
      await act(async () => {
        audio.currentTime = second.audio!.endMs / 1000;
        fireEvent.timeUpdate(audio);
      });
    }
    expect(play).toHaveBeenCalledTimes(3);
    expect(active()).toBeNull();
    expect(screen.getByRole("button", { name: "Dengar lagi" })).toBeVisible();
  });

  it("keeps the audible ayah when regrouping and cancels the old playback", async () => {
    const user = userEvent.setup();
    const { container } = renderPlayer("/surah/112?jumlah=3");
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause");
    expect(screen.getByText("Ayat 1–3 dari 4")).toBeVisible();
    expect(screen.queryByLabelText("Ayat 4")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Dengar" }));
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    fireEvent.playing(audio);
    audio.currentTime = 12;
    fireEvent.timeUpdate(audio);
    expect(screen.getByLabelText("Ayat 3")).toHaveAttribute("aria-current", "true");
    await user.click(screen.getByRole("button", { name: "2 ayat" }));
    expect(pause).toHaveBeenCalled();
    expect(screen.getByText("Ayat 3–4 dari 4")).toBeVisible();
    expect(container.querySelectorAll('[data-phase="now"]')).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Dengar" })).toBeVisible();
    expect((screen.getByTestId("quran-audio") as HTMLAudioElement).currentTime).toBe(11.129);
  });

  it("navigates unequal groups and applies reading aids to every verse in a group", async () => {
    const user = userEvent.setup();
    renderPlayer("/surah/113?jumlah=3&ayat=4");
    expect(screen.getByText("Ayat 4–5 dari 5")).toBeVisible();
    expect(screen.getByRole("button", { name: "Selesai" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Sebelumnya" }));
    expect(screen.getByText("Ayat 1–3 dari 5")).toBeVisible();
    await user.click(screen.getByText("Bantuan baca dan arti"));
    await user.click(screen.getByRole("button", { name: "Tampilkan arti" }));
    await user.click(screen.getByRole("button", { name: "Fokus Latin" }));
    for (const verse of getSurah(113)!.verses.slice(0, 3)) {
      const region = screen.getByLabelText("Ayat " + verse.ayahNumber);
      expect(region.querySelector("p")?.textContent).toBe(verse.transliteration);
      expect(region.querySelector('[dir="rtl"]')?.textContent).toBe(verse.arabic);
      expect(screen.getByText(verse.translation)).toBeVisible();
    }
    await user.click(screen.getByRole("button", { name: "Mode fokus" }));
    expect(document.querySelectorAll(".verse-latin, .verse-translation")).toHaveLength(0);
    expect(document.querySelectorAll(".verse-arabic")).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(screen.getByText("Ayat 4–5 dari 5")).toBeVisible();
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "5");
  });

  it("uses a shared playback position for both scripts during pause, seek and replay", async () => {
    const user = userEvent.setup();
    renderPlayer();
    const panel = screen.getByLabelText("Ayat 1");
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    const current = () => Array.from(panel.querySelectorAll('[data-phase="now"]'), (node) => node.textContent);
    expect(current()).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Dengar" }));
    fireEvent.playing(audio);
    audio.currentTime = 1.763;
    fireEvent.timeUpdate(audio);
    expect(current()).toEqual([ikhlasFirstVerse!.arabic.split(" ")[1], "huwa"]);
    expect(panel.parentElement!.style.getPropertyValue("--wipe")).toBe("50.00%");
    await user.click(screen.getByRole("button", { name: "Jeda" }));
    fireEvent.pause(audio);
    expect(panel.parentElement!.style.getPropertyValue("--wipe")).toBe("50.00%");
    audio.currentTime = 2.933;
    fireEvent.seeked(audio);
    expect(current()).toEqual([ikhlasFirstVerse!.arabic.split(" ")[2], "llāhu"]);
    expect(panel.querySelector('[dir="rtl"]')?.textContent).toBe(ikhlasFirstVerse!.arabic);
    expect(panel.querySelector('[dir="ltr"]')?.textContent).toBe(ikhlasFirstVerse!.transliteration);
    await user.click(screen.getByRole("button", { name: "Dengar" }));
    audio.currentTime = ikhlasFirstVerse!.audio!.endMs / 1000;
    fireEvent.timeUpdate(audio);
    expect(current()).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Dengar lagi" }));
    fireEvent.playing(audio);
    expect(current()).toEqual([ikhlasFirstVerse!.arabic.split(" ")[0], "Qul"]);
  });

  it("resets the wipe on repeat, respects focus and removes old highlights on navigation", async () => {
    const user = userEvent.setup();
    const { container } = renderPlayer();
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    const active = () => container.querySelectorAll('[data-phase="now"]');
    await user.click(screen.getByRole("button", { name: "Ulangi 3 kali" }));
    await user.click(screen.getByRole("button", { name: "Dengar" }));
    fireEvent.playing(audio);
    await act(async () => {
      audio.currentTime = ikhlasFirstVerse!.audio!.endMs / 1000;
      fireEvent.timeUpdate(audio);
    });
    fireEvent.playing(audio);
    expect(active()[1]).toHaveTextContent("Qul");
    await user.click(screen.getByRole("button", { name: "Mode fokus" }));
    expect(active()).toHaveLength(1);
    expect(active()[0].closest("p")).toHaveAttribute("dir", "rtl");
    await user.click(screen.getByRole("button", { name: "Keluar fokus" }));
    await user.click(screen.getByText("Bantuan baca dan arti"));
    await user.click(screen.getByRole("button", { name: "Sorot bacaan" }));
    expect(active()).toHaveLength(0);
    audio.currentTime = 3;
    fireEvent.timeUpdate(audio);
    expect(active()).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "Sorot bacaan" }));
    expect(await screen.findByText("llāhu")).toHaveAttribute("data-phase", "now");
    await user.click(screen.getByRole("button", { name: "Berikutnya" }));
    fireEvent.playing(audio);
    expect(screen.getByLabelText("Ayat 2")).toBeVisible();
    expect(active()).toHaveLength(0);
  });

  it("reveals the reading on playback, yields to manual scroll and clears the wipe on failure", async () => {
    const user = userEvent.setup();
    const { container } = renderPlayer();
    const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
    await user.click(screen.getByRole("button", { name: "Dengar" }));
    const scroll = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    const bounds = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue(new DOMRect(24, -100, 72, 64));
    try {
      fireEvent.playing(audio);
      expect(scroll).toHaveBeenCalledWith(0, -116);
      fireEvent.wheel(window);
      audio.currentTime = 2;
      fireEvent.timeUpdate(audio);
      expect(scroll).toHaveBeenCalledOnce();
      expect(screen.getByText("huwa")).toHaveAttribute("data-phase", "now");
      fireEvent.error(audio);
      expect(container.querySelector('[data-phase="now"]')).toBeNull();
      expect(screen.getByText(/Periksa koneksi/)).toBeVisible();
    } finally {
      bounds.mockRestore();
      scroll.mockRestore();
    }
  });

  it("keeps Arabic visible when Latin becomes the focus", async () => {
    const user = userEvent.setup();
    renderPlayer();
    await user.click(screen.getByText("Bantuan baca dan arti"));
    await user.click(screen.getByRole("button", { name: "Fokus Latin" }));
    expect(screen.getByLabelText("Ayat 1")).toBeVisible();
    expect(screen.getByText(ikhlasFirstVerse!.transliteration!)).toHaveClass("is-primary");
    expect(screen.getByText(ikhlasFirstVerse!.arabic.split(/\s+/).slice(0, 2).join(" "))).toHaveClass("chunk-0");
  });

  it("shows the translation only when requested", async () => {
    const user = userEvent.setup();
    renderPlayer();
    await user.click(screen.getByText("Bantuan baca dan arti"));
    expect(screen.queryByText(ikhlasFirstVerse!.translation)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tampilkan arti" }));
    expect(screen.getByText(ikhlasFirstVerse!.translation)).toBeVisible();
  });

  it("offers a larger Latin aid and optional visual word grouping", async () => {
    const user = userEvent.setup();
    renderPlayer();
    await user.click(screen.getByText("Bantuan baca dan arti"));
    expect(screen.getByText(ikhlasFirstVerse!.transliteration!)).toHaveClass("is-large");
    await user.click(screen.getByRole("button", { name: "Latin besar" }));
    expect(screen.getByText(ikhlasFirstVerse!.transliteration!)).not.toHaveClass("is-large");
    await user.click(screen.getByRole("button", { name: "Kelompok warna" }));
    expect(screen.getByText(ikhlasFirstVerse!.arabic.split(/\s+/).slice(0, 2).join(" "))).toHaveClass("chunk-0");
  });

  it("keeps Arabic visible while every Juz Amma verse offers Latin and flow-color aids", async () => {
    const user = userEvent.setup();
    renderPlayer("/surah/78");
    await user.click(screen.getByText("Bantuan baca dan arti"));
    const ayah = screen.getByLabelText("Ayat 1");
    expect(ayah.querySelector('[lang="ar"]')?.textContent).not.toEqual("");
    expect(screen.getByRole("button", { name: "Fokus Latin" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Kelompok warna" })).toBeEnabled();
    expect(screen.getByRole("button", { name: /^Dengar( lagi)?$/ })).toBeVisible();
  });
});
