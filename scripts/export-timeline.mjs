// Exports a film's sound events (from src/films/<film>/timeline.ts) to audio/<film>/events.json,
// so the Python sound pipeline is timed by exactly the same numbers as the picture.
// Usage: node scripts/export-timeline.mjs test
import { build } from "esbuild";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const film = process.argv[2] ?? "test";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const outFile = path.join(os.tmpdir(), `timeline-${film}-${Date.now()}.mjs`);
await build({
  entryPoints: [path.join(root, "src/films", film, "timeline.ts")],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: outFile,
  logLevel: "error",
});
const t = await import(pathToFileURL(outFile).href);
fs.rmSync(outFile);
const data = {
  film,
  fps: t.FPS,
  duration: t.DURATION,
  marks: Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === "number")),
  scenes: t.SCENES ?? null,
  events: t.soundEvents(),
  cuts: (t.CUTS ?? t.SHOTS ?? []).map((c) => ({ from: c.from, to: c.to, i: c.i, set: c.spec.set, act: c.spec.act })),
};
const dir = path.join(root, "audio", film);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "events.json"), JSON.stringify(data, null, 1));
console.log(`wrote audio/${film}/events.json: ${data.events.length} events, ${data.duration} frames`);
