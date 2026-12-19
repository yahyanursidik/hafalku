import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { ReadingMode } from "../../features/quran/groups";
import type { Verse, VerseAudio } from "../../features/quran/types";
import { Icon } from "../Icon";
import { PracticeControls } from "./PracticeControls";
import { createPlayback, defaultPractice, initialPlayback, type Practice } from "./playback";

type PlayerProps = VerseAudio & {
  mediaRef?: RefObject<HTMLAudioElement | null>;
  previous?: ReactNode;
  next?: ReactNode;
  range?: string;
  mode?: ReadingMode;
  verses?: Verse[];
  editing?: boolean;
  children?: (feedback: { imitateAyah?: number; showCursor: boolean }) => ReactNode;
  selection?: {
    onFinish: () => void;
    onSettings: () => void;
  };
};

const emptyVerses: Verse[] = [];

export function QuranAudioPlayer(clip: PlayerProps) {
  const [pace, setPace] = useState({ perAyah: 1, pause: defaultPractice.pause });
  return <ReadingPlayer key={clip.mode === 2 || clip.mode === 3 ? "groups" : clip.mode}
    clip={clip} pace={pace} setPace={setPace} />;
}

// Keep the child's pace across mode changes, but don't carry a long group loop
// into a new full surah. Every new clip gets its own playback lifecycle.
function ReadingPlayer({ clip, pace, setPace }: {
  clip: PlayerProps;
  pace: Omit<Practice, "rounds">;
  setPace: (pace: Omit<Practice, "rounds">) => void;
}) {
  const [rounds, setRounds] = useState(1);
  // Even a final group of one keeps the same round count as earlier groups.
  const multiple = clip.mode === 2 || clip.mode === 3 || (clip.verses?.length ?? 0) > 1;
  return <VersePlayer key={[clip.source, clip.startMs, clip.endMs, clip.mode].join(":")} {...clip} multiple={multiple}
    practice={{ ...pace, rounds: multiple ? rounds : 1 }}
    setPractice={({ perAyah, pause, rounds }) => {
      setPace({ perAyah, pause });
      setRounds(rounds);
    }} />;
}

function VersePlayer({ source, startMs, endMs, mediaRef, previous, next, range, selection, children,
  verses = emptyVerses, practice, setPractice, editing, multiple }:
  PlayerProps & { practice: Practice; setPractice: (practice: Practice) => void; multiple: boolean }) {
  const localRef = useRef<HTMLAudioElement>(null);
  const audioRef = mediaRef ?? localRef;
  const player = useRef<ReturnType<typeof createPlayback> | null>(null);
  const [state, setState] = useState(initialPlayback);
  const [expanded, setExpanded] = useState(false);
  const { index, phase, attempt, round, seconds } = state;
  const { rounds, perAyah, pause } = practice;
  const waiting = phase === "waiting" || phase === "held";
  const busy = phase === "loading" || phase === "playing";
  const ayah = verses[index]?.ayahNumber;
  const canStep = selection && verses.length > 1;
  const turnAction = state.last ? "Sudah" : "Lanjut";

  useEffect(() => {
    const controller = createPlayback(audioRef.current!, { startMs, endMs }, verses, setState);
    player.current = controller;
    return () => {
      controller.dispose();
      player.current = null;
    };
  }, [audioRef, startMs, endMs, verses]);

  useEffect(() => {
    if (editing) player.current?.pause();
  }, [editing]);

  function jump(target: number) {
    player.current?.jump(target);
    document.getElementById("ayat-" + verses[target].ayahNumber)?.scrollIntoView?.({ block: "start" });
  }

  function change(value: Practice) {
    if (value.perAyah === perAyah && value.pause === pause && value.rounds === rounds) return;
    player.current?.resetPractice();
    setPractice(value);
  }

  const timer = waiting && pause !== "manual" && (
    <button type="button" className="turn-clock" aria-label={phase === "held" ? "Lanjutkan hitung mundur" : "Jeda hitung mundur"}
      onClick={() => {
        player.current?.toggleTimer();
        if (ayah) document.getElementById("ayat-" + ayah)?.scrollIntoView?.({ block: "nearest" });
      }}>
      <Icon name={phase === "held" ? "play" : "pause"} /><span role="timer">{seconds} dtk</span>
    </button>
  );

  const label = phase === "loading" ? "Memuat…" : busy ? "Jeda" : phase === "finished" ? "Dengar lagi" :
    phase === "error" ? "Coba lagi" : waiting ? turnAction : "Dengar";
  const progress = perAyah > 1 ? attempt + "/" + perAyah : rounds > 1 ? round + "/" + rounds : null;

  return (
    <>
      <audio ref={audioRef} data-testid="quran-audio" src={source} preload="metadata" />
      <PracticeControls multiple={multiple} practice={practice} change={change} expanded={expanded}
        onExpand={() => {
          if (!expanded) player.current?.pause();
          setExpanded(!expanded);
        }} />
      <div className="playback">
        {children?.({ imitateAyah: waiting ? ayah : undefined, showCursor: busy || phase === "paused" })}
        <nav className={"verse-navigation" + (selection ? " sequence" : "") + (waiting ? " your-turn" : "")} aria-label="Pindah ayat">
          {selection ? (
            <div className="sequence-tools">
              <button type="button" className="text-link" onClick={() => {
                player.current?.pause();
                selection.onSettings();
              }}><Icon name="tune" />Atur</button>
              {timer || <div className="sequence-position">
                <span aria-live="polite">Ayat {ayah}</span>
                {canStep && <progress aria-label="Posisi dalam pilihan" max={verses.length} value={index + 1} />}
              </div>}
              <button type="button" className="text-link" onClick={selection.onFinish}>Selesai<Icon name="check" /></button>
            </div>
          ) : waiting && (
            <div className="turn-tools">
              <span>Tirukan{ayah ? " ayat " + ayah : " bacaan"}</span>
              {timer}
            </div>
          )}
          {selection ? canStep && (
            <button type="button" className="secondary" aria-label="Ayat sebelumnya"
              disabled={index === 0} onClick={() => jump(index - 1)}>
              <Icon name="back" /><span>Sebelumnya</span>
            </button>
          ) : previous}
          <button type="button" className="primary listen" aria-label={label} onClick={() => {
            setExpanded(false);
            player.current?.toggle(practice);
          }}>
            {waiting ? (
              <span className="turn-label"><span>Giliranmu!</span><span>{label}<Icon name={state.last ? "check" : "next"} /></span></span>
            ) : (
              <>
                <Icon name={busy ? "pause" : phase === "finished" ? "again" : "play"} />
                {label}
                {phase === "playing" && progress && <small aria-hidden="true">{progress}</small>}
              </>
            )}
          </button>
          {selection ? canStep && (
            <button type="button" className="secondary" aria-label="Ayat berikutnya"
              disabled={index === verses.length - 1} onClick={() => jump(index + 1)}>
              <span>Berikutnya</span><Icon name="next" />
            </button>
          ) : next}
        </nav>
        <p className="audio-status" aria-live="polite">
          {phase === "error" ? "Periksa koneksi, lalu ketuk Coba lagi." :
            phase === "finished" ? (pause ? "Latihan selesai. Mau dengar lagi?" : "Sekarang giliranmu. Coba ikuti pelan-pelan.") :
            waiting ? (phase === "held" ? "Waktu berhenti. " : "") + "Giliranmu meniru" + (ayah ? " ayat " + ayah : "") + ". Ketuk " + turnAction + " jika sudah siap." :
            busy && perAyah > 1 ? (ayah ? "Ayat " + ayah + " · " : "") + "Bacaan " + attempt + " dari " + perAyah +
              (rounds > 1 ? " · Putaran " + round + " dari " + rounds : "") :
            busy && rounds > 1 ? "Putaran " + round + " dari " + rounds :
            busy ? "Dengarkan dulu, ya." : range ? "Dengarkan ayat " + range + ", lalu ikuti." : "Dengarkan, lalu ikuti."}
        </p>
      </div>
    </>
  );
}
