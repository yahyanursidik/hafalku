import { resolve } from "node:path";
import { loadQuranDataset } from "../server/quran/dataset.js";
import { writeJuzAmmaDataset } from "../server/quran/juzAmma.js";
import { validateQuranDataset } from "../server/quran/validate.js";

const output = process.argv[2];
if (!output || output.startsWith("-")) throw new Error("Pass a new directory for the Juz Amma release");
const directory = resolve(output);
await writeJuzAmmaDataset(directory);
const report = validateQuranDataset(await loadQuranDataset(directory));
console.log(JSON.stringify({ directory, ...report }, null, 2));
if (!report.valid) process.exitCode = 1;
