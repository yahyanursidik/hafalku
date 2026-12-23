import { useEffect, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { arabicWords } from "../../features/quran/wordSync";

export type PencilMark = {
  ayah: number;
  word: number;
  left: number;
  top: number;
  width: number;
  height: number;
  flip: boolean;
  raised: boolean;
  input: "hover" | "touch" | "keyboard" | "edge";
};

// Measure text in place so colored phrases and the qari's wipe keep their original shaping.
function wordBoxes(line: HTMLElement) {
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const boxes: DOMRect[] = [];
  if (!range.getBoundingClientRect) return boxes;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const match of arabicWords(node.textContent ?? "")) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      boxes.push(range.getBoundingClientRect());
    }
  }
  return boxes;
}

function nearest(boxes: DOMRect[], x: number, y: number) {
  let best = Infinity;
  let word = -1;
  boxes.forEach((box, index) => {
    const dx = Math.max(box.left - x, x - box.right, 0);
    const dy = Math.abs(y - (box.top + box.bottom) / 2);
    if (!box.width || dx > 24 || dy > box.height / 2 + 22) return;
    const distance = dx + dy;
    if (distance < best) {
      best = distance;
      word = index;
    }
  });
  return word;
}

function revealReading(line: HTMLElement, top: number, bottom: number, limit: number) {
  const latin = line.parentElement?.querySelector(".verse-latin")?.getBoundingClientRect();
  if (latin?.height && Math.max(latin.bottom, bottom) - Math.min(latin.top, top) <= limit - 24) {
    top = Math.min(top, latin.top);
    bottom = Math.max(bottom, latin.bottom);
  }
  if (top < 12) window.scrollBy(0, Math.floor(top - 12));
  else if (bottom > limit - 12) window.scrollBy(0, Math.ceil(bottom - limit + 12));
}

export function useReadingPencil(panel: RefObject<HTMLDivElement | null>, enabled: boolean) {
  const [mark, setMark] = useState<PencilMark | null>(null);
  const keyboard = mark?.input === "keyboard";
  const visible = !!mark;

  useEffect(() => {
    if (!enabled || !visible) return;
    const clear = () => setMark(null);
    const outside = (event: Event) => {
      const line = event.target instanceof Element && event.target.closest(".verse-arabic");
      if (!line || !panel.current?.contains(line)) clear();
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") clear();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", clear);
    window.addEventListener("blur", clear);
    if (!keyboard) window.addEventListener("scroll", clear, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", clear);
      window.removeEventListener("blur", clear);
      window.removeEventListener("scroll", clear);
    };
  }, [enabled, keyboard, panel, visible]);

  function point(line: HTMLElement, word: number, box: DOMRect, input: PencilMark["input"], x?: number) {
    const bounds = line.getBoundingClientRect();
    const controls = panel.current?.parentElement?.querySelector(".verse-navigation");
    const limit = Math.min(window.innerHeight, controls?.getBoundingClientRect().top ?? Infinity);
    // Amiri Quran can place a kasrah below the text range's descent.
    const underline = box.bottom + Math.ceil(box.height * .13);
    const bottom = underline + Math.min(26, Math.max(19, box.height * .22));
    const tip = x === undefined ? box.width / 2 : Math.max(0, Math.min(box.width, x - box.left));
    // Sliding along the same word only moves the tip, without re-rendering the verse list.
    line.style.setProperty("--pencil-tip", tip + "px");
    if (input === "keyboard") revealReading(line, box.top, bottom, limit);
    const raised = input !== "keyboard" && bottom > limit && box.top > 26;
    if (input === "hover" && !raised && bottom > limit) input = "edge";
    const ayah = Number(line.dataset.ayah);
    const left = box.left - bounds.left;
    const top = box.top - bounds.top;
    const height = underline - box.top;
    if (mark?.ayah === ayah && mark.word === word && mark.input === input &&
        mark.top === top && mark.left === left && mark.width === box.width && mark.height === height && mark.raised === raised) return;
    setMark({ ayah, word, left, top, width: box.width, height, flip: box.right + 48 > window.innerWidth, raised, input });
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    const line = event.target instanceof Element && event.target.closest<HTMLElement>(".verse-arabic");
    const selecting = event.pointerType === "mouse" && event.buttons && !window.getSelection()?.isCollapsed;
    if (!line || event.isPrimary === false || selecting) {
      setMark(null);
      return;
    }
    const boxes = wordBoxes(line);
    const word = nearest(boxes, event.clientX, event.clientY);
    if (word < 0) setMark(null);
    else point(line, word, boxes[word], event.pointerType === "touch" ? "touch" : "hover", event.clientX);
  }

  function step(key: string) {
    if (!panel.current) return;
    const lines = [...panel.current.querySelectorAll<HTMLElement>(".verse-arabic")];
    if (!lines.length) return;
    let row = Math.max(0, lines.findIndex((line) => Number(line.dataset.ayah) === mark?.ayah));
    let boxes = wordBoxes(lines[row]);
    let word = mark?.word ?? 0;
    if (key === "Home") word = 0;
    if (key === "End") word = boxes.length - 1;
    if (key === "ArrowLeft" && mark) word++;
    if (key === "ArrowRight" && mark) word--;
    if (word >= boxes.length && row < lines.length - 1) {
      boxes = wordBoxes(lines[++row]);
      word = 0;
    } else if (word < 0 && row > 0) {
      boxes = wordBoxes(lines[--row]);
      word = boxes.length - 1;
    }
    if (boxes[word]) point(lines[row], word, boxes[word], "keyboard");
  }

  const handlers = enabled ? {
    role: "group",
    tabIndex: 0,
    "aria-label": "Bacaan ayat",
    "aria-keyshortcuts": "ArrowLeft ArrowRight Home End Escape",
    "aria-description": "Panah kiri untuk kata berikutnya, panah kanan untuk kembali. Escape menyembunyikan pensil.",
    onPointerDown: follow,
    onPointerMove: follow,
    onPointerCancel: () => setMark(null),
    onPointerLeave: (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== "touch" && !keyboard) setMark(null);
    },
    onFocus: () => {
      if (!mark && panel.current?.matches(":focus-visible")) step("Home");
    },
    onBlur: () => setMark(null),
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      step(event.key);
    },
  } : {};

  return { handlers, mark: enabled ? mark : null };
}
