import { render } from "@testing-library/react";
import { surahs } from "../../features/quran/fixtures";
import { getPhraseChunkEnds } from "../../features/quran/learningChunks";
import { VerseDisplay } from "./VerseDisplay";

it("renders all 564 verses without any edits even in colored groups with Latin above", () => {
  const items = surahs.flatMap((surah) => surah.verses.map((verse) => ({ surah, verse })));
  const { container } = render(<>
    {items.map(({ surah, verse }) => (
      <VerseDisplay key={surah.number + ":" + verse.ayahNumber} verse={verse} focusLanguage="latin"
        showTransliteration showTranslation={false} largeTransliteration showColorGroups
        phraseChunkEnds={getPhraseChunkEnds(surah.number, verse.ayahNumber, verse.arabic.match(/\S+/gu)!.length)} />
    ))}
  </>);
  const rendered = [...container.querySelectorAll('p[lang="ar"][dir="rtl"]')];
  expect(rendered).toHaveLength(564);
  expect(rendered.map((element) => element.textContent)).toEqual(items.map(({ verse }) => verse.arabic));
});
