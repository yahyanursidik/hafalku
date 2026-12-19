import { afterEach, beforeEach, vi } from "vitest";
import { getSurah } from "../../features/quran/fixtures";
import { verseRange } from "../../features/quran/groups";
import { claimAudio } from "../../lib/audio";
import { createPlayback, defaultPractice, initialPlayback, type Practice } from "./playback";

const verses = getSurah(112)!.verses;
const choice = verseRange(verses, 2, 3)!;

function setup(options: Partial<Practice>) {
  const audio = document.createElement("audio");
  const starts: number[] = [];
  vi.spyOn(audio, "play").mockImplementation(async () => { starts.push(audio.currentTime); });
  let state = initialPlayback;
  const player = createPlayback(audio, choice.audio!, choice.items, (value) => { state = value; });
  const toggle = () => player.toggle({ ...defaultPractice, ...options });
  const end = (ayah: number) => {
    audio.currentTime = verses[ayah - 1].audio!.endMs / 1000;
    audio.dispatchEvent(new Event("timeupdate"));
  };
  return { player, audio, starts, state: () => state, toggle, end };
}

describe("recitation practice", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("gives a turn after every recitation including the last, counting per-ayah repeats inside each round", () => {
    const { player, starts, state, toggle, end, audio } = setup({ perAyah: 2, rounds: 3, pause: 5 });
    toggle();
    const expected: number[] = [];
    for (let round = 1; round <= 3; round++) {
      for (const ayah of [2, 3]) {
        for (let attempt = 1; attempt <= 2; attempt++) {
          expected.push(verses[ayah - 1].audio!.startMs / 1000);
          expect(starts).toEqual(expected);
          end(ayah);
          audio.dispatchEvent(new Event("timeupdate"));
          audio.dispatchEvent(new Event("ended"));
          expect(state()).toMatchObject({ phase: "waiting", seconds: 5, attempt, round, index: ayah - 2 });
          expect(state().last).toBe(expected.length === 12);
          vi.advanceTimersByTime(4999);
          expect(starts).toEqual(expected);
          expect(state().seconds).toBe(1);
          vi.advanceTimersByTime(1);
        }
      }
    }
    expect(state().phase).toBe("finished");
    expect(starts).toHaveLength(12);
    expect(vi.getTimerCount()).toBe(0);
    toggle();
    expect(starts.at(-1)).toBe(6.211);
    expect(state()).toMatchObject({ round: 1, attempt: 1 });
    player.dispose();
  });

  it("uses the actual ayah duration and freezes the remaining milliseconds when the timer is held", () => {
    const { player, starts, state, toggle, end } = setup({ pause: "ayah" });
    toggle();
    end(2);
    expect(state().seconds).toBe(5);
    vi.advanceTimersByTime(1525);
    player.toggleTimer();
    expect(state()).toMatchObject({ phase: "held", seconds: 3 });
    vi.advanceTimersByTime(60000);
    expect(starts).toEqual([6.211]);
    player.toggleTimer();
    vi.advanceTimersByTime(4480 - 1525 - 1);
    expect(starts).toEqual([6.211]);
    vi.advanceTimersByTime(1);
    expect(starts).toEqual([6.211, 11.129]);
    end(3);
    expect(state().seconds).toBe(6);
    vi.advanceTimersByTime(5600);
    expect(state().phase).toBe("finished");
    player.dispose();
  });

  it("waits indefinitely in manual mode and never runs an old countdown after a skip", () => {
    for (const pause of ["manual", 10] as const) {
      const { player, starts, state, toggle, end } = setup({ pause });
      toggle();
      end(2);
      if (pause === "manual") vi.advanceTimersByTime(60000);
      expect(state().phase).toBe("waiting");
      expect(starts).toEqual([6.211]);
      toggle();
      vi.advanceTimersByTime(15000);
      expect(starts).toEqual([6.211, 11.129]);
      end(3);
      toggle();
      expect(state().phase).toBe("finished");
      expect(vi.getTimerCount()).toBe(0);
      player.dispose();
    }
  });

  it("repeats each ayah without a countdown and preserves the exact point on pause", () => {
    const { player, audio, starts, state, toggle, end } = setup({ perAyah: 2 });
    toggle();
    audio.currentTime = 7;
    toggle();
    expect(state().phase).toBe("paused");
    toggle();
    end(2);
    end(2);
    end(3);
    end(3);
    expect(starts).toEqual([6.211, 7, 6.211, 11.129, 11.129]);
    expect(state().phase).toBe("finished");
    player.dispose();
  });

  it("cancels a pending start on guide audio, navigation, changes, errors and unmount", () => {
    for (const action of ["guide", "jump", "settings", "error", "dispose"]) {
      const { player, audio, starts, state, toggle, end } = setup({ perAyah: 3, pause: 3 });
      toggle();
      end(2);
      if (action === "guide") {
        const release = claimAudio(() => {});
        expect(state().phase).toBe("held");
        release();
      } else if (action === "jump") {
        player.jump(1);
        expect(audio.currentTime).toBe(11.129);
      } else if (action === "settings") {
        player.resetPractice();
        expect(audio.currentTime).toBe(6.211);
      } else if (action === "error") {
        audio.dispatchEvent(new Event("error"));
        expect(state().phase).toBe("error");
      } else player.dispose();
      vi.advanceTimersByTime(10000);
      expect(starts).toEqual([6.211]);
      expect(vi.getTimerCount()).toBe(0);
      if (action !== "dispose") player.dispose();
    }
  });
});
