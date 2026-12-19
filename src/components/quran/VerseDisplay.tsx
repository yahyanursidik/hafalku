import { Fragment, memo, useMemo, type RefObject } from "react";
import type { Verse } from "../../features/quran/types";
import { getPhraseChunkEnds } from "../../features/quran/learningChunks";
import { wordTrack } from "../../features/quran/wordSync";
import { useRecitation, type Cursor } from "./useRecitation";

type VerseDisplayProps = {
  verse: Verse;
  cursor?: Cursor | null;
  imitating?: boolean;
  numbered?: boolean;
  showTransliteration: boolean;
  showTranslation: boolean;
  largeTransliteration: boolean;
  showColorGroups: boolean;
  focusLanguage: "arabic" | "latin";
  phraseChunkEnds: number[];
};

type VerseListProps = Omit<VerseDisplayProps, "verse" | "phraseChunkEnds" | "cursor" | "imitating"> & {
  surahNumber: number;
  verses: Verse[];
  imitateAyah?: number;
  showCursor?: boolean;
  mediaRef?: RefObject<HTMLAudioElement | null>;
};

export function VerseList({ surahNumber, verses, mediaRef, imitateAyah, showCursor = true, ...settings }: VerseListProps) {
  const { panel, cursor } = useRecitation(mediaRef, verses, imitateAyah);
  const rows = useMemo(() => verses.map((verse) => ({
    verse,
    phraseChunkEnds: getPhraseChunkEnds(surahNumber, verse.ayahNumber, verse.arabic.match(/\S+/gu)?.length ?? 0),
  })), [surahNumber, verses]);
  return (
    <div ref={panel} className="verse-list">
      {rows.map(({ verse, phraseChunkEnds }) => (
        <VerseRow key={verse.ayahNumber} {...settings} verse={verse} phraseChunkEnds={phraseChunkEnds}
          imitating={imitateAyah === verse.ayahNumber}
          cursor={showCursor && cursor?.ayah === verse.ayahNumber ? cursor : null} />
      ))}
    </div>
  );
}

function FollowingText({ parts, cursor }: { parts: string[]; cursor: Cursor }) {
  return parts.map((text, index) => {
    const state = index < cursor.completed ? "read" : index === cursor.completed && cursor.active ? "now" : "next";
    const word = text.trimEnd();
    return (
      <Fragment key={index}>
        <span data-word={index + 1} data-phase={state}>{word}</span>{text.slice(word.length)}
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
  verse, cursor, numbered, imitating, showTransliteration, showTranslation, largeTransliteration,
  showColorGroups, focusLanguage, phraseChunkEnds,
}: VerseDisplayProps) {
  const track = useMemo(() => wordTrack(verse), [verse]);
  const latinFirst = focusLanguage === "latin";
  const latin = showTransliteration && verse.transliteration && (
    <p dir="ltr" className={"verse-latin" + (latinFirst ? " is-primary" : "") + (largeTransliteration ? " is-large" : "")}>
      {cursor && track?.latin ? <FollowingText parts={track.latin} cursor={cursor} /> : verse.transliteration}
    </p>
  );
  return (
    <section id={"ayat-" + verse.ayahNumber} className={numbered ? "verse-display numbered" : "verse-display"}
      data-imitating={imitating || undefined}
      aria-label={"Ayat " + verse.ayahNumber} aria-current={cursor || imitating ? "true" : undefined}>
      {numbered && <span className="ayah-number" aria-hidden="true">{verse.ayahNumber}</span>}
      {latinFirst && latin}
      <p className="verse-arabic" dir="rtl" lang="ar">
        {cursor && track
          ? <FollowingText parts={track.arabic} cursor={cursor} />
          : <ReadingGroups text={verse.arabic} ends={phraseChunkEnds} colors={showColorGroups} />}
      </p>
      {!latinFirst && latin}
      {showTranslation && <p className="verse-translation">{verse.translation}</p>}
    </section>
  );
}

const VerseRow = memo(VerseDisplay);
