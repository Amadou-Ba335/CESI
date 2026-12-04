// Génère supabase/schema.sql à partir des données du jeu (src/data) : une seule source de vérité.
// Usage : node supabase/build-sql.mjs
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";

const out = join(mkdtempSync(join(tmpdir(), "a0-")), "data.cjs");
await build({
  stdin: {
    contents: `export * from "./src/data/archives"; export * from "./src/data/citizens"; export * from "./src/data/events"; export * from "./src/data/anomalies";`,
    resolveDir: process.cwd(), loader: "ts",
  },
  bundle: true, platform: "node", format: "cjs", outfile: out, logLevel: "error",
});
const d = createRequire(import.meta.url)(out);

const q = s => (s === null || s === undefined ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const arr = a => `array[${a.map(q).join(", ")}]::text[]`;
const rows = [];

rows.push("\n-- ---------------------------------------------------------------------\n-- 4. Contenu du jeu (généré depuis src/data)\n-- ---------------------------------------------------------------------");
d.ARCHIVES.forEach((a, i) => rows.push(
  `insert into public.archives values (${q(a.id)}, ${i}, ${q(a.title)}, ${q(a.category)}, ${q(a.classification)}, ${q(a.author)}, ${q(a.createdAt)}, ${q(a.modifiedAt)}, ${q(a.status)}, ${q(a.summary)}, ${arr(a.body)}, ${arr(a.references)});`));
d.CITIZENS.forEach((c, i) => rows.push(
  `insert into public.citizens values (${q(c.id)}, ${i}, ${q(c.name)}, ${q(c.born)}, ${q(c.city)}, ${q(c.occupation)}, ${q(c.status)}, ${q(c.clearance)}, ${arr(c.notes)}, ${c.registered}, ${c.hasDossier});`));
d.EVENTS.forEach((e, i) => rows.push(
  `insert into public.events values (${q(e.id)}, ${i}, ${q(e.date)}, ${e.year}, ${q(e.title)}, ${q(e.description)}, ${q(e.source)});`));
rows.push("\n-- Réponses (privées)");
d.ANOMALIES.forEach(a => {
  const kw = a.id === 8 ? [d.ACCESS_CODE.toLowerCase()] : a.keywords.map(d.normalize);
  rows.push(`insert into public.anomalies values (${a.id}, ${q(a.ref)}, ${q(a.title)}, ${arr(a.suspects)}, ${arr(a.types)}, ${arr(kw)}, ${q(a.fragment.char)}, ${a.fragment.position});`);
});

const head = readFileSync("supabase/schema.head.sql", "utf8");
const fns = readFileSync("supabase/schema.functions.sql", "utf8");
writeFileSync("supabase/schema.sql", head + fns + rows.join("\n") + "\n");
console.log("supabase/schema.sql généré");
