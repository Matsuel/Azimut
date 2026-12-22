// Contrôle du dossier du titre (docs/titre/) : bun .claude/skills/rapport-titre/check.ts
// 34 compétences avec un état et une section chacune, 15 éliminatoires, liens et ancres valides, budgets de mots.
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";

const root = (await Bun.$`git rev-parse --show-toplevel`.text()).trim();
process.chdir(root);

const DIR = "docs/titre";
const COMPETENCES = 34;
const ELIMINATORY =
    "C1.1.1 C1.2.2 C1.3.2 C1.4.1 C1.6 C2.2.1 C2.2.2 C2.2.3 C2.3.1 C3.1 C3.2.1 C3.4.2 C4.1.2 C4.2.1 C4.3.2".split(" ");
const STATES = ["prouvé", "partiel", "absent"];
// Budget de mots par section des dossiers écrits (docs/titre/README.md, « Calendrier et formats »)
const BLOCKS: Record<string, { file: string; words?: number }> = {
    "1": { file: "bc01-cadrer.md" },
    "2": { file: "bc02-concevoir-developper.md", words: 900 },
    "3": { file: "bc03-piloter.md" },
    "4": { file: "bc04-maintenir.md", words: 800 },
};

const errors: string[] = [];
const read = (path: string) => readFileSync(path, "utf8");

const rows = read(join(DIR, "competences.md"))
    .split("\n")
    .filter((line) => /^\| C\d/.test(line))
    .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()))
    .map(([title, eliminatory, state]) => ({ id: title!.split(" ")[0]!, eliminatory: eliminatory !== "", state: state! }));

const ids = new Set(rows.map((row) => row.id));
if (rows.length !== COMPETENCES || ids.size !== COMPETENCES) errors.push(`competences.md : ${ids.size} compétences sur ${rows.length} lignes, ${COMPETENCES} attendues`);
for (const row of rows) {
    if (!STATES.includes(row.state)) errors.push(`${row.id} : état inconnu « ${row.state} »`);
    if (row.eliminatory !== ELIMINATORY.includes(row.id)) errors.push(`${row.id} : marque éliminatoire fausse`);
}

for (const [block, { file, words }] of Object.entries(BLOCKS)) {
    const sections = read(join(DIR, file)).split(/^### /m).slice(1);
    const found = sections.map((section) => section.split(" ")[0]!);
    for (const { id } of rows.filter((row) => row.id[1] === block)) {
        if (found.filter((other) => other === id).length !== 1) errors.push(`${file} : une section « ### ${id} » attendue`);
    }
    for (const [index, section] of sections.entries()) {
        const count = section.split(/\s+/).length;
        if (words && count > words) errors.push(`${file} ${found[index]} : ${count} mots, budget ${words}`);
    }
}

// Ancre GitHub d'un titre : minuscules, ponctuation retirée, espaces en tirets
const anchors = (path: string) =>
    [...read(path).matchAll(/^#{1,6} (.+)$/gm)].map((match) =>
        match[1]!.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-"),
    );
const files = [...new Bun.Glob(`${DIR}/*.md`).scanSync("."), "CHANGELOG.md"];
for (const file of files) {
    for (const match of read(file).matchAll(/\]\(([^)\s]+)\)/g)) {
        const [path, anchor] = match[1]!.split("#");
        if (/^(https?|mailto):/.test(match[1]!)) continue;
        const target = path ? join(dirname(file), path) : file;
        if (!existsSync(target)) errors.push(`${file} : lien mort ${match[1]}`);
        else if (anchor && statSync(target).isFile() && !anchors(target).includes(anchor)) errors.push(`${file} : ancre absente ${match[1]}`);
    }
}

for (const block of Object.keys(BLOCKS)) {
    const own = rows.filter((row) => row.id[1] === block);
    const count = (state: string) => own.filter((row) => row.state === state).length;
    const missing = own.filter((row) => row.eliminatory && row.state !== "prouvé").map((row) => row.id);
    console.log(`BC0${block} : ${STATES.map((state) => `${count(state)} ${state}`).join(", ")} sur ${own.length} ; éliminatoires non prouvées : ${missing.join(", ") || "aucune"}`);
}
// Le README cite le marqueur dans ses règles : il ne compte pas
const holes = files.filter((file) => !file.endsWith("README.md")).reduce((sum, file) => sum + (read(file).match(/À COMPLÉTER :/g)?.length ?? 0), 0);
console.log(`${holes} « À COMPLÉTER » restants.`);
for (const error of errors) console.error(`✗ ${error}`);
process.exit(errors.length > 0 ? 1 : 0);
