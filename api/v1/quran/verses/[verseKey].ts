import { createGetHandler } from "../../../../server/http/get.js";
import { getVerse } from "../../../../server/quran/read.js";
import { createQuranReadRepository } from "../../../../server/quran/repository.js";

export default createGetHandler("/api/v1/quran/verses/:verseKey", ({ param }) =>
  getVerse(createQuranReadRepository(), param("verseKey")),
);
