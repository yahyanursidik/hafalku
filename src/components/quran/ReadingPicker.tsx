import { useEffect, useRef, useState } from "react";
import { fullSurah, groupSizes, verseGroup, verseRange, type Reading } from "../../features/quran/groups";
import type { Verse } from "../../features/quran/types";
import { Icon } from "../Icon";

type PickerProps = {
  verses: Verse[];
  group: Reading;
  onChange: (reading: Reading) => void;
  onEdit: (editing: boolean) => void;
  editing: boolean;
  currentIndex: () => number;
};

export function ReadingPicker({ verses, group, onChange, onEdit, editing, currentIndex }: PickerProps) {
  const trigger = useRef<HTMLButtonElement>(null);

  function close() {
    onEdit(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <div className="segments group-size" role="group" aria-label="Pilihan ayat">
        {groupSizes.map((size) => (
          <button key={size} type="button" aria-pressed={!editing && group.mode === size}
            onClick={() => onChange(group.mode === size ? group : verseGroup(verses, currentIndex(), size))}>
            <span className="count-lines" aria-hidden="true">
              {groupSizes.slice(0, size).map((line) => <i key={line} />)}
            </span>
            {size} ayat
          </button>
        ))}
        <button type="button" aria-pressed={!editing && group.mode === "surah"} onClick={() => onChange(fullSurah(verses))}>
          <Icon name="book" />Surah penuh
        </button>
        <button type="button" ref={trigger} aria-pressed={editing || group.mode === "range"} aria-expanded={editing}
          aria-controls={editing ? "range-form" : undefined} onClick={() => onEdit(!editing)}>
          <Icon name="tune" />Pilih ayat
        </button>
      </div>
      {editing && <RangeForm verses={verses} group={group} onCancel={close} onApply={(reading) => {
        close();
        onChange(reading);
      }} />}
    </>
  );
}

function RangeForm({ verses, group, onCancel, onApply }: {
  verses: Verse[];
  group: Reading;
  onCancel: () => void;
  onApply: (reading: Reading) => void;
}) {
  const [from, setFrom] = useState(group.start + 1);
  const [to, setTo] = useState(group.end);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    form.current?.querySelector("select")?.focus({ preventScroll: true });
    form.current?.scrollIntoView?.({ block: "nearest" });
  }, []);

  return (
    <form id="range-form" className="range-form" ref={form} aria-label="Pilih ayat hafalan"
      onKeyDown={(event) => { if (event.key === "Escape") onCancel(); }}
      onSubmit={(event) => {
        event.preventDefault();
        const reading = verseRange(verses, from, to);
        if (reading) onApply(reading);
      }}>
      <div className="range-fields">
        <label>Dari ayat
          <select value={from} onChange={(event) => {
            const start = Number(event.target.value);
            setFrom(start);
            setTo(Math.max(start, to));
          }}>
            {verses.map(({ ayahNumber }) => <option key={ayahNumber}>{ayahNumber}</option>)}
          </select>
        </label>
        <Icon name="next" />
        <label>Sampai ayat
          <select value={to} onChange={(event) => setTo(Number(event.target.value))}>
            {verses.slice(from - 1).map(({ ayahNumber }) => <option key={ayahNumber}>{ayahNumber}</option>)}
          </select>
        </label>
      </div>
      <p role="status">{to === from ? "Ayat " + from + " saja" : (to - from + 1) + " ayat untuk dihafalkan"}</p>
      <div className="actions">
        <button type="button" className="text-link" onClick={onCancel}>Batal</button>
        <button type="submit" className="primary"><Icon name="check" />Terapkan</button>
      </div>
    </form>
  );
}
