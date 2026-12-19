import { useId, useLayoutEffect, useRef } from "react";
import { Icon } from "../Icon";
import type { Practice } from "./playback";

type Props = {
  multiple: boolean;
  practice: Practice;
  change: (practice: Practice) => void;
  expanded: boolean;
  onExpand: () => void;
};

export function PracticeControls({ multiple, practice, change, expanded, onExpand }: Props) {
  const panelId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const { perAyah, rounds, pause } = practice;
  const count = multiple ? rounds : perAyah;
  const pauseLabel = pause === "manual" ? "Tunggu saya" : pause === "ayah" ? "Sesuai ayat" :
    pause ? pause + " dtk" : "Tanpa jeda";

  useLayoutEffect(() => {
    if (expanded) panel.current?.scrollIntoView?.({ block: "nearest" });
  }, [expanded, multiple, perAyah, rounds]);

  return (
    <div className="practice" ref={panel}>
      <button type="button" className="practice-toggle" aria-expanded={expanded} aria-controls={panelId} onClick={onExpand}>
        <Icon name="timer" />
        <span>Ulang dan jeda
          <small>{perAyah}× tiap ayat · {pauseLabel}{rounds > 1 && " · Semua " + rounds + "×"}</small>
        </span>
        <Icon name={expanded ? "close" : "next"} />
      </button>
      <div className="practice-controls" id={panelId}>
        <div className={"practice-fields" + (multiple ? "" : " single")}>
          {multiple && (
            <label>
              <span><Icon name="again" />Tiap ayat</span>
              <select value={perAyah} onChange={(event) => change({ ...practice, perAyah: Number(event.target.value) })}>
                {[1, 2, 3, 5, 10].map((n) => <option key={n} value={n}>{n} kali</option>)}
              </select>
            </label>
          )}
          <label>
            <span><Icon name="timer" />Jeda meniru</span>
            <select value={pause} onChange={(event) => {
              const value = event.target.value;
              change({ ...practice, pause: value === "ayah" || value === "manual" ? value : Number(value) });
            }}>
              <option value="0">Tanpa jeda</option>
              <option value="ayah">Sesuai ayat</option>
              {[3, 5, 10, 15, 20, 30].map((n) => <option key={n} value={n}>{n} detik</option>)}
              <option value="manual">Tunggu saya</option>
            </select>
          </label>
        </div>
        <div className="repeat-controls" role="group" aria-label={multiple ? "Putar semua ayat" : "Putar tiap ayat"}>
          <span><Icon name="again" />{multiple ? "Semua" : "Putar"}</span>
          {(multiple ? [1, 3, 5, 10] : [1, 2, 3, 5, 10]).map((n) => (
            <button key={n} type="button" aria-label={"Ulangi " + n + " kali"} aria-pressed={count === n}
              onClick={() => change(multiple ? { ...practice, rounds: n } : { ...practice, perAyah: n })}>{n}×</button>
          ))}
        </div>
        {multiple && perAyah > 1 && rounds > 1 &&
          <p className="practice-hint">Tiap ayat dibaca {perAyah} kali. Semua ayat diputar {rounds} putaran.</p>}
      </div>
    </div>
  );
}
