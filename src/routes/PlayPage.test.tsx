import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { vi } from "vitest";
import { AppRoutes } from "../app/AppRoutes";

function game(path = "/bermain") {
  render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);
  return userEvent.setup();
}

const button = (name: string) => screen.getByRole("button", { name });

describe("Bermain", () => {
  afterEach(() => vi.restoreAllMocks());

  it("allows a retry, reveals the sample and offers two playable syllables for each word", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play");
    const user = game();
    expect(play).not.toHaveBeenCalled();
    const seen = new Set<string>();
    for (let i = 0; i < 3; i++) {
      await user.click(button("Dengarkan"));
      const source = (play.mock.instances.at(-1) as HTMLAudioElement).src;
      const word = source.split("/").at(-1)!.replace(".mp3", "");
      seen.add(word);
      expect(screen.queryByRole("img", { name: /^Contoh / })).not.toBeInTheDocument();
      const choices = screen.getAllByRole("button", { name: /^Pilih / });
      expect(new Set(choices.map((choice) => choice.ariaLabel)).size).toBe(3);
      await user.click(choices.find((choice) => choice.ariaLabel !== "Pilih " + word)!);
      expect(screen.getByRole("status")).toHaveTextContent("Coba lagi");
      expect(screen.getByRole("img", { name: "Contoh " + word })).toBeVisible();
      await user.click(button("Pilih " + word));
      expect(screen.getByRole("status")).toHaveTextContent("Betul");
      for (const [j, part] of [word.slice(0, 2), word.slice(2)].entries()) {
        await user.click(button("Suku kata " + (j + 1) + ", " + part));
        expect((play.mock.instances.at(-1) as HTMLAudioElement).src).toContain("/id/" + part + ".mp3");
      }
      await user.click(button(i === 2 ? "Selesai" : "Lanjut"));
    }
    expect(seen.size).toBe(3);
    expect(screen.getByRole("heading", { name: "Tiga tebakan selesai!" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Ke beranda" })).toHaveAttribute("href", "/");
    await user.click(button("Main lagi"));
    expect(screen.getByLabelText("Tebakan 1 dari 3")).toBeVisible();
  });

  it("lets a child play visually when the letter audio fails, and resets on mode change", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValueOnce(new Error("offline"));
    const user = game("/bermain?jenis=huruf");
    await user.click(button("Dengarkan"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Cocokkan");
    const letter = screen.getByRole("img", { name: /^Contoh / }).ariaLabel!.slice("Contoh ".length);
    await user.click(button("Pilih " + letter));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Betul");
    await user.click(button("Gambar"));
    expect(screen.getByRole("heading", { name: "Gambar yang mana?" })).toBeVisible();
    expect(screen.queryByRole("img", { name: /^Contoh / })).not.toBeInTheDocument();
    await user.click(button("Lihat contoh"));
    expect(screen.getByRole("img", { name: /^Contoh / })).toBeVisible();
  });
});
