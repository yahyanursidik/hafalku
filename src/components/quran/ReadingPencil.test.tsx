import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getSurah } from "../../features/quran/fixtures";
import { arabicWords, wordTrack } from "../../features/quran/wordSync";
import { MemorizationPlayer } from "../../routes/MemorizationPlayer";

const verses = getSurah(78)!.verses;
const line = (ayah: number) => screen.getByLabelText("Ayat " + ayah).querySelector<HTMLElement>(".verse-arabic")!;
const mark = () => document.querySelector(".reading-mark");
const button = (name: string) => screen.getByRole("button", { name });
const touch = { pointerType: "touch", pointerId: 2, isPrimary: true, clientX: 280, clientY: 150 };
const mouse = { ...touch, pointerType: "mouse", pointerId: 1 };

beforeEach(() => {
  const create = document.createRange.bind(document);
  // jsdom has no font layout. Supply a right-to-left row with a break after two words.
  vi.spyOn(document, "createRange").mockImplementation(() => {
    const range = create();
    range.getBoundingClientRect = () => {
      const paragraph = range.startContainer.parentElement!.closest<HTMLElement>(".verse-arabic")!;
      const index = arabicWords(paragraph.textContent!).findIndex(([text]) => text === range.toString());
      return new DOMRect(index % 2 ? 145 : 240, 100 + Math.floor(index / 2) * 140, 80, 100);
    };
    return range;
  });
  render(<MemoryRouter initialEntries={["/surah/78?jumlah=2"]}>
    <Routes><Route path="/surah/:surahNumber" element={<MemorizationPlayer />} /></Routes>
  </MemoryRouter>);
  vi.spyOn(screen.getByRole("navigation", { name: "Pindah ayat" }), "getBoundingClientRect")
    .mockReturnValue(new DOMRect(0, 600, 380, 80));
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

it("tracks only nearby Arabic words, including gaps and wrapped lines, without changing the text or audio", () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play");
  fireEvent.pointerMove(line(1), { ...mouse, clientX: 385 });
  expect(mark()).toBeNull();
  fireEvent.pointerMove(line(1), { ...mouse, clientX: 332 });
  expect(mark()).toHaveAttribute("data-position", "1");
  expect(line(1)).toHaveAttribute("data-guiding", "hover");
  fireEvent.pointerMove(line(1), { ...mouse, clientX: 226 });
  expect(mark()).toHaveAttribute("data-position", "2");
  expect(document.querySelector("[data-pointed]")?.textContent).toBe(wordTrack(verses[0])!.latin![1].trim());
  expect(line(1).textContent).toBe(verses[0].arabic);
  expect(line(1).nextElementSibling?.textContent).toBe(verses[0].transliteration);
  fireEvent.pointerMove(line(2), { ...mouse, clientY: 281 });
  expect(mark()).toHaveAttribute("data-position", "3");
  expect(line(1)).not.toHaveAttribute("data-guiding");
  expect(document.querySelectorAll(".reading-mark")).toHaveLength(1);
  fireEvent.pointerMove(line(2).nextElementSibling!, mouse);
  expect(mark()).toBeNull();
  expect(play).not.toHaveBeenCalled();
});

it("lets a child trace, lift a finger and keep their place until scrolling or tapping elsewhere", () => {
  fireEvent.pointerDown(line(1), touch);
  fireEvent.pointerMove(line(1), { ...touch, clientX: 165 });
  fireEvent.pointerUp(line(1), touch);
  fireEvent.pointerLeave(line(1), touch);
  expect(mark()).toHaveAttribute("data-position", "2");
  expect(line(1)).toHaveAttribute("data-guiding", "touch");
  fireEvent.scroll(window);
  expect(mark()).toBeNull();
  fireEvent.pointerDown(line(1), touch);
  fireEvent.pointerCancel(line(1), touch);
  expect(mark()).toBeNull();
  fireEvent.pointerDown(line(2), touch);
  fireEvent.pointerDown(document.body, touch);
  expect(mark()).toBeNull();
});

it("lets the keyboard follow words across verses in reading order and dismiss the pencil", async () => {
  const user = userEvent.setup();
  await user.click(button("Ulangi 10 kali"));
  await user.tab();
  expect(screen.getByRole("group", { name: "Bacaan ayat" })).toHaveFocus();
  expect(mark()).toHaveAttribute("data-position", "1");
  await user.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(line(2)).toHaveAttribute("data-guiding", "keyboard");
  expect(mark()).toHaveAttribute("data-position", "1");
  expect(screen.getByText("Ayat 2, kata ke-1")).toHaveAttribute("aria-live", "polite");
  await user.keyboard("{ArrowRight}");
  expect(line(1)).toHaveAttribute("data-guiding", "keyboard");
  expect(mark()).toHaveAttribute("data-position", "2");
  await user.keyboard("{Home}");
  expect(mark()).toHaveAttribute("data-position", "1");
  await user.keyboard("{End}");
  expect(mark()).toHaveAttribute("data-position", "2");
  await user.keyboard("{Escape}");
  expect(mark()).toBeNull();
  await user.tab();
  expect(button("Dengar")).toHaveFocus();
});

it("moves the pencil above a word near the toolbar and reveals the paired Latin for keyboard reading", async () => {
  const user = userEvent.setup();
  const nav = screen.getByRole("navigation", { name: "Pindah ayat" });
  vi.mocked(nav.getBoundingClientRect).mockReturnValue(new DOMRect(0, 220, 380, 80));
  const scroll = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
  vi.spyOn(line(1).nextElementSibling!, "getBoundingClientRect").mockReturnValue(new DOMRect(40, 245, 260, 30));
  fireEvent.pointerMove(line(1), mouse);
  expect(mark()).toHaveAttribute("data-raised", "true");
  expect(scroll).not.toHaveBeenCalled();
  fireEvent.pointerLeave(line(1), mouse);
  await user.click(button("Ulangi 10 kali"));
  await user.tab();
  expect(scroll).toHaveBeenCalledWith(0, 67);
  fireEvent.resize(window);
  expect(mark()).toBeNull();
});

it("keeps the qari's yellow wipe independent of the manual pencil and works in focus mode", async () => {
  const user = userEvent.setup();
  const audio = screen.getByTestId("quran-audio") as HTMLAudioElement;
  await user.click(button("Dengar"));
  fireEvent.playing(audio);
  audio.currentTime = 1;
  fireEvent.timeUpdate(audio);
  fireEvent.pointerMove(line(1), { ...mouse, clientX: 180 });
  expect(line(1).querySelector('[data-phase="now"]')).toHaveAttribute("data-word", "1");
  expect(document.querySelector("[data-pointed]")).toHaveAttribute("data-word", "2");
  expect(audio.currentTime).toBe(1);
  await user.click(button("Mode fokus"));
  fireEvent.pointerMove(line(1), mouse);
  expect(mark()).toHaveAttribute("data-position", "1");
  expect(document.querySelector(".verse-latin")).toBeNull();
  await user.click(button("Pensil baca"));
  fireEvent.pointerMove(line(1), mouse);
  expect(mark()).toBeNull();
  expect(line(1).querySelector('[data-phase="now"]')).toHaveAttribute("data-word", "1");
  await user.click(button("Berikutnya"));
  expect(button("Pensil baca")).toHaveAttribute("aria-pressed", "false");
  await user.click(button("Pensil baca"));
  expect(mark()).toBeNull();
  fireEvent.pointerMove(line(3), mouse);
  expect(mark()).toHaveAttribute("data-position", "1");
  fireEvent.pointerLeave(line(3), mouse);
  expect(mark()).toBeNull();
});
