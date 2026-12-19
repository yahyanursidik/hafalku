import { createGetHandler } from "../../../../server/http/get.js";
import { listSurahs } from "../../../../server/quran/read.js";
import { createQuranReadRepository } from "../../../../server/quran/repository.js";

export default createGetHandler("/api/v1/quran/surahs", ({ query }) =>
  listSurahs(createQuranReadRepository(), { page: query("page"), limit: query("limit") }),
);
