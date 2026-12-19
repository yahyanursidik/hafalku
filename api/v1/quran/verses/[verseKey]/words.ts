import { createGetHandler } from "../../../../../server/http/get.js";
import { getVerseWords } from "../../../../../server/quran/read.js";
import { createQuranReadRepository } from "../../../../../server/quran/repository.js";

export default createGetHandler("/api/v1/quran/verses/:verseKey/words", ({ param }) =>
  getVerseWords(createQuranReadRepository(), param("verseKey")),
);
