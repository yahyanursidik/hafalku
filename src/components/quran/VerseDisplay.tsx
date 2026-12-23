import { Fragment, memo, useMemo, type RefObject } from "react";
import type { Verse } from "../../features/quran/types";
import { getPhraseChunkEnds } from "../../features/quran/learningChunks";
import { wordTrack } from "../../features/quran/wordSync";
import { useRecitation, type Cursor } from "./useRecitation";
import { useReadingPencil, type PencilMark } from "./useReadingPencil";

type VerseDisplayProps = {
  verse: Verse;
  cursor?: Cursor | null;
  mark?: PencilMark;
  imitating?: boolean;
  numbered?: boolean;
  showTransliteration: boolean;
  showTranslation: boolean;
  largeTransliteration: boolean;
  showColorGroups: boolean;
  focusLanguage: "arabic" | "latin";
  phraseChunkEnds: number[];
};

type VerseListProps = Omit<VerseDisplayProps, "verse" | "phraseChunkEnds" | "cursor" | "imitating" | "mark"> & {
  surahNumber: number;
  verses: Verse[];
  imitateAyah?: number;
  showCursor?: boolean;
  pencil?: boolean;
  mediaRef?: RefObject<HTMLAudioElement | null>;
};

export function VerseList({ surahNumber, verses, mediaRef, imitateAyah, showCursor = true, pencil = true, ...settings }: VerseListProps) {
  const { panel, cursor } = useRecitation(mediaRef, verses, imitateAyah);
  const { handlers, mark } = useReadingPencil(panel, pencil);
  const rows = useMemo(() => verses.map((verse) => ({
    verse,
    phraseChunkEnds: getPhraseChunkEnds(surahNumber, verse.ayahNumber, verse.arabic.match(/\S+/gu)?.length ?? 0),
  })), [surahNumber, verses]);
  return (
    <div ref={panel} className="verse-list" data-pencil={pencil || undefined} {...handlers}>
      {pencil && <span className="pencil-position" aria-live="polite" aria-atomic="true">
        {mark?.input === "keyboard" && `Ayat ${mark.ayah}, kata ke-${mark.word + 1}`}
      </span>}
      {rows.map(({ verse, phraseChunkEnds }) => (
        <VerseRow key={verse.ayahNumber} {...settings} verse={verse} phraseChunkEnds={phraseChunkEnds}
          mark={mark?.ayah === verse.ayahNumber ? mark : undefined}
          imitating={imitateAyah === verse.ayahNumber}
          cursor={showCursor && cursor?.ayah === verse.ayahNumber ? cursor : null} />
      ))}
    </div>
  );
}

function FollowingText({ parts, cursor, pointed }: { parts: string[]; cursor?: Cursor | null; pointed?: number }) {
  return parts.map((text, index) => {
    const state = !cursor ? undefined : index < cursor.completed ? "read" : index === cursor.completed && cursor.active ? "now" : "next";
    const word = text.trimEnd();
    return (
      <Fragment key={index}>
        <span data-word={index + 1} data-phase={state} data-pointed={index === pointed || undefined}>{word}</span>{text.slice(word.length)}
      </Fragment>
    );
  });
}

function ReadingGroups({ text, ends, colors }: { text: string; ends: number[]; colors: boolean }) {
  if (!colors) return text;
  const words = text.match(/\s*\S+\s*/gu) ?? [];
  const cuts = [...new Set([...ends, words.length])].filter((end) => end > 0 && end <= words.length).sort((a, b) => a - b);
  return cuts.map((end, index) => (
    <span className={"verse-chunk chunk-" + (index % 3)} key={end}>{words.slice(cuts[index - 1] ?? 0, end).join("")}</span>
  ));
}

export function VerseDisplay({
  verse, cursor, mark, numbered, imitating, showTransliteration, showTranslation, largeTransliteration,
  showColorGroups, focusLanguage, phraseChunkEnds,
}: VerseDisplayProps) {
  const track = useMemo(() => wordTrack(verse), [verse]);
  const latinFirst = focusLanguage === "latin";
  const latin = showTransliteration && verse.transliteration && (
    <p dir="ltr" className={"verse-latin" + (latinFirst ? " is-primary" : "") + (largeTransliteration ? " is-large" : "")}>
      {(cursor || mark) && track?.latin
        ? <FollowingText parts={track.latin} cursor={cursor} pointed={mark?.word} />
        : verse.transliteration}
    </p>
  );
  return (
    <section id={"ayat-" + verse.ayahNumber} className={numbered ? "verse-display numbered" : "verse-display"}
      data-imitating={imitating || undefined}
      aria-label={"Ayat " + verse.ayahNumber} aria-current={cursor || imitating ? "true" : undefined}>
      {numbered && <span className="ayah-number" aria-hidden="true">{verse.ayahNumber}</span>}
      {latinFirst && latin}
      <p className="verse-arabic" dir="rtl" lang="ar" data-ayah={verse.ayahNumber} data-guiding={mark?.input}>
        {cursor && track
          ? <FollowingText parts={track.arabic} cursor={cursor} />
          : <ReadingGroups text={verse.arabic} ends={phraseChunkEnds} colors={showColorGroups} />}
        {mark && <span aria-hidden="true" className="reading-mark" data-position={mark.word + 1}
          data-flip={mark.flip || undefined} data-raised={mark.raised || undefined}
          style={{ left: mark.left, top: mark.top, width: mark.width, height: mark.height }} />}
      </p>
      {!latinFirst && latin}
      {showTranslation && <p className="verse-translation">{verse.translation}</p>}
    </section>
  );
}

const VerseRow = memo(VerseDisplay);
