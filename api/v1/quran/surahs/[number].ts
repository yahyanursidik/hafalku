import { createGetHandler } from "../../../../server/http/get.js";
import { getSurah } from "../../../../server/quran/read.js";
import { createQuranReadRepository } from "../../../../server/quran/repository.js";

export default createGetHandler("/api/v1/quran/surahs/:number", ({ param }) =>
  getSurah(createQuranReadRepository(), param("number")),
);
