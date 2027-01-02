// Contrôles « Avant de rendre la main » (AGENTS.md racine) sur le diff courant :
// bun .claude/skills/verify/verify.ts [base]   (base par défaut : merge-base avec develop)
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = (await Bun.$`git rev-parse --show-toplevel`.text()).trim();
process.chdir(root);

const git = async (...args: string[]) => (await Bun.$`git ${args}`.quiet().nothrow().text()).trim();
// Options : --hook (Stop hook de Claude Code : base = changements non commités, échec bloquant via le code 2)
//           --ci   (CI GitHub : tests et format sont déjà des jobs à part)
const args = Bun.argv.slice(2);
const hook = args.includes("--hook");
const ci = args.includes("--ci");
const readHookInput = async () => {
    try {
        return JSON.parse((await Bun.stdin.text()) || "{}") as { stop_hook_active?: boolean };
    } catch {
        return {};
    }
};
// stop_hook_active : l'agent a déjà été renvoyé corriger une fois, on le laisse finir (pas de boucle infinie)
const stopHookActive = hook && !process.stdin.isTTY && (await readHookInput()).stop_hook_active === true;
const base = args.find((arg) => !arg.startsWith("--")) ?? (hook ? "HEAD" : (await git("merge-base", "HEAD", "develop")) || "HEAD");
// Une base inconnue ferait un diff vide, donc un faux « aucun changement »
if ((await Bun.$`git rev-parse --verify --quiet ${base}^{tree}`.quiet().nothrow()).exitCode !== 0) {
    console.error(`Base inconnue : ${base}`);
    process.exit(2);
}

const changed = [
    ...new Set([
        ...(await git("diff", "--name-only", base)).split("\n"),
        ...(await git("ls-files", "--others", "--exclude-standard")).split("\n"),
    ]),
].filter((file) => file && existsSync(file));

if (changed.length === 0) {
    console.log(`Aucun changement depuis ${base}.`);
    process.exit(0);
}

const failures: string[] = [];
const warnings: string[] = [];
const passes: string[] = [];
const touched = (pattern: RegExp) => changed.some((file) => pattern.test(file));

// --- Workspaces touchés, avec leurs dépendants (un changement de package se propage aux apps qui l'importent)

type Workspace = { dir: string; name: string; deps: string[] };
const workspaces: Workspace[] = (await git("ls-files", "apps/*/package.json", "packages/*/package.json"))
    .split("\n")
    .map((file) => {
        const pkg = JSON.parse(readFileSync(file, "utf8"));
        const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).filter((dep) => dep.startsWith("@azimut/"));
        return { dir: dirname(file), name: pkg.name as string, deps };
    });

const toCheck = new Set(workspaces.filter((ws) => touched(new RegExp(`^${ws.dir}/`))).map((ws) => ws.name));
for (let grew = true; grew; ) {
    grew = false;
    for (const ws of workspaces) {
        if (!toCheck.has(ws.name) && ws.deps.some((dep) => toCheck.has(dep))) {
            toCheck.add(ws.name);
            grew = true;
        }
    }
}

const run = async (label: string, cwd: string, cmd: string[]) => {
    const proc = Bun.spawn(cmd, { cwd, stdout: "pipe", stderr: "pipe" });
    const output = (await new Response(proc.stdout).text()) + (await new Response(proc.stderr).text());
    if ((await proc.exited) === 0) passes.push(label);
    else failures.push(`${label}\n${output.trim().split("\n").slice(-25).join("\n")}`);
};

for (const ws of workspaces.filter((ws) => toCheck.has(ws.name))) {
    // contracts n'a pas de tsconfig : il est vérifié à travers les apps qui l'importent
    if (existsSync(join(ws.dir, "tsconfig.json"))) await run(`tsc ${ws.dir}`, ws.dir, ["bunx", "tsc", "--noEmit"]);
}
// Tests : le dossier `test/` de chaque app touchée (ou dont une dépendance a changé)
for (const ws of workspaces.filter((ws) => !ci && toCheck.has(ws.name) && existsSync(join(ws.dir, "test")))) {
    await run(`bun test ${ws.dir}`, ws.dir, ["bun", "test"]);
}
if (touched(/^apps\/web\//)) await run("lint apps/web", "apps/web", ["bun", "run", "lint"]);
if (!ci && touched(/^apps\/web\//)) await run("format apps/web", "apps/web", ["bun", "run", "format:check"]);

// --- Lignes ajoutées par le diff (fichiers non suivis : tout leur contenu)

const added = new Map<string, string[]>();
let current = "";
for (const line of (await git("diff", "-U0", base)).split("\n")) {
    if (line.startsWith("+++ ")) current = line.replace(/^\+\+\+ (b\/)?/, "");
    else if (line.startsWith("+") && current) added.set(current, [...(added.get(current) ?? []), line.slice(1)]);
}
for (const file of (await git("ls-files", "--others", "--exclude-standard")).split("\n").filter(Boolean)) {
    if (/\.(ts|tsx|js|mjs|sql|prisma|md|json)$/.test(file)) added.set(file, readFileSync(file, "utf8").split("\n"));
}
const codeFiles = [...added.keys()].filter((file) => /\.(ts|tsx)$/.test(file) && !file.startsWith(".claude/"));
const addedIn = (pattern: RegExp, files = codeFiles) =>
    files.flatMap((file) => (added.get(file) ?? []).filter((line) => pattern.test(line)).map((line) => `${file} : ${line.trim()}`));

// --- Règles strictes du dépôt

const envFiles = changed.filter((file) => /(^|\/)\.env(\.|$)/.test(file) && !file.endsWith(".env.example"));
if (envFiles.length > 0) failures.push(`Fichier .env dans le diff : ${envFiles.join(", ")}`);

const rawSql = addedIn(/\$queryRaw|\$executeRaw|Prisma\.sql|Unsafe\(/, codeFiles.filter((file) => !file.includes("prisma/migrations/")));
if (rawSql.length > 0) failures.push(`SQL écrit à la main hors migration (règle « Base de données ») :\n${rawSql.join("\n")}`);

if (touched(/(^|\/)generated\//)) failures.push("Fichier de `generated/` modifié : il ne s'édite jamais, régénère-le.");

if (touched(/^apps\/core-backend\/prisma\/schema\.prisma$/)) {
    if (!touched(/^apps\/core-backend\/prisma\/migrations\//)) failures.push("`schema.prisma` modifié sans nouvelle migration dans `prisma/migrations/`.");
    warnings.push("Schéma Prisma modifié : lance `bun run db:generate` et vérifie qu'une colonne ajoutée à une table non vide est nullable ou a une `@default`.");
}

// --- Règles mécaniques des AGENTS.md (bloquantes : un motif suffit, aucun jugement requis)

const addedCode = (pattern: RegExp, files = codeFiles) =>
    files.flatMap((file) =>
        (added.get(file) ?? [])
            .filter((line) => !/^\s*(\/\/|\/\*|\*)/.test(line) && pattern.test(line))
            .map((line) => `${file} : ${line.trim()}`),
    );
const webFiles = codeFiles.filter((file) => file.startsWith("apps/web/src/") && !file.startsWith("apps/web/src/components/ui/"));
// Fichiers où Next.js (ou next-intl : i18n/request.ts) impose un `export default`
const NEXT_FILE = /(^|\/)(page|layout|error|global-error|not-found|loading|template|default|route|proxy|opengraph-image|icon|sitemap|robots|manifest)\.tsx?$|^apps\/web\/src\/i18n\/request\.ts$/;

const mechanical = [
    {
        rule: "`process.env` hors `env.ts` (AGENTS.md racine, « Conventions communes »)",
        hits: addedCode(
            /process\.env\b/,
            codeFiles.filter((file) => !/(^|\/)(env\.ts|test\/|[^/]+\.config\.ts$)/.test(file) && !/^packages\/(utils|kafka)\//.test(file)),
        ),
    },
    {
        rule: "Taille de texte Tailwind (`text-sm`, `text-xs`) : utilise les tokens du thème `text-body`, `text-small`… (apps/web/AGENTS.md, « Forme du code »)",
        hits: addedCode(/\btext-(sm|xs)\b/, webFiles),
    },
    {
        rule: "`<a href>` interne : utilise `next/link` et `routes` (apps/web/AGENTS.md, « Navigation »)",
        hits: addedCode(/<a\b[^>]*\bhref=(?!["'](?:https?:|mailto:|tel:|#))/, webFiles),
    },
    {
        rule: "Import relatif entre apps ou vers `packages/` : passe par `@azimut/<nom>` (AGENTS.md racine, « Rangement »)",
        hits: addedCode(/from\s+["'](?:\.\.\/)+(?:apps\/|packages\/|core-backend\/|market-service\/|backtest-engine\/|web\/)/, codeFiles),
    },
    {
        rule: "`export default` hors fichiers imposés par Next (apps/web/AGENTS.md, « Forme du code »)",
        hits: addedCode(/^\s*export\s+default\b/, webFiles.filter((file) => !NEXT_FILE.test(file))),
    },
];
for (const { rule, hits } of mechanical) if (hits.length > 0) failures.push(`${rule} :\n${hits.join("\n")}`);

// `import type` obligatoire pour les contrats dans le web (zod n'est pas embarqué dans le front)
const runtimeContracts = webFiles.filter(
    (file) =>
        (added.get(file) ?? []).some((line) => line.includes("@azimut/contracts")) &&
        /import\s+(?!type\b)(?:(?!\bfrom\b)[^])*?\bfrom\s+["']@azimut\/contracts/.test(readFileSync(file, "utf8")),
);
if (runtimeContracts.length > 0) {
    failures.push(`Import runtime de \`@azimut/contracts\` dans le web : utilise \`import type\` (apps/web/AGENTS.md, « Rangement ») :\n${runtimeContracts.join("\n")}`);
}

// Mêmes clés FR et EN (apps/web/AGENTS.md, « Libellés »)
if (touched(/^apps\/web\/messages\/(fr|en)\.json$/)) {
    const flatten = (value: unknown, prefix: string): string[] =>
        typeof value === "object" && value !== null
            ? Object.entries(value).flatMap(([key, child]) => flatten(child, prefix ? `${prefix}.${key}` : key))
            : [prefix];
    const keys = (file: string) => new Set(flatten(JSON.parse(readFileSync(file, "utf8")), ""));
    try {
        const fr = keys("apps/web/messages/fr.json");
        const en = keys("apps/web/messages/en.json");
        const gaps = [
            ...[...fr].filter((key) => !en.has(key)).map((key) => `${key} : absente de en.json`),
            ...[...en].filter((key) => !fr.has(key)).map((key) => `${key} : absente de fr.json`),
        ];
        if (gaps.length > 0) failures.push(`Clés différentes entre fr.json et en.json (apps/web/AGENTS.md, « Libellés ») :\n${gaps.join("\n")}`);
    } catch (error) {
        failures.push(`apps/web/messages/*.json illisible : ${error instanceof Error ? error.message : error}`);
    }
}

// --- Points à juger (avertissements)

const anys = addedIn(/:\s*any\b|as any\b|<any>/);
if (anys.length > 0) warnings.push(`\`any\` ajouté :\n${anys.join("\n")}`);

const consoles = addedIn(/console\.(log|debug|info)\(/);
if (consoles.length > 0) warnings.push(`console.* ajouté (logs via Logger.here()) ou reste de debug :\n${consoles.join("\n")}`);

const catalogs: { code: RegExp; catalog: string | RegExp; label?: string }[] = [
    { code: /^apps\/core-backend\/(routes|controller)\//, catalog: "apps/core-backend/API.md" },
    { code: /^apps\/market-service\/(routes|controller)\//, catalog: "apps/market-service/API.md" },
    {
        code: /^apps\/web\/src\/(components\/(?!ui\/)|lib\/|features\/[^/]+\/(api|hook|constants|utils|types)\.ts$)/,
        // Catalogue scindé : sommaire dans apps/web/COMPONENTS.md, une entrée par domaine dans features/<domaine>/COMPONENTS.md
        catalog: /^apps\/web\/(src\/features\/[^/]+\/)?COMPONENTS\.md$/,
        label: "apps/web/COMPONENTS.md (ou features/<domaine>/COMPONENTS.md)",
    },
];
for (const { code, catalog, label } of catalogs) {
    const documented = typeof catalog === "string" ? changed.includes(catalog) : changed.some((file) => catalog.test(file));
    if (touched(code) && !documented) {
        warnings.push(`${label ?? catalog} inchangé alors que ${changed.filter((file) => code.test(file)).join(", ")} a changé : mets l'entrée à jour si une route ou un élément catalogué a changé.`);
    }
}

// Dossier du titre (AGENTS.md racine, « Dossier du titre ») : une feature ou un correctif y laisse une preuve. Pas dans le
// hook : le dossier s'écrit à la clôture, pas à chaque étape. En CI, la PR est en HEAD détaché : la branche vient de GitHub.
const branch = Bun.env.GITHUB_HEAD_REF || (await git("branch", "--show-current"));
if (!hook && /^(feat|fix)\//.test(branch) && touched(/^(apps|packages)\/.*(?<!\.md)$/) && !touched(/^docs\/titre\//)) {
    warnings.push("`docs/titre/` inchangé sur une branche de feature ou de correctif : lance le skill `rapport-titre` avant la PR, ou justifie (rien de nouveau à prouver).");
}

// Code testable modifié sans test (AGENTS.md racine, « Conventions communes » : un comportement ajouté a son test dans le
// même diff). Les tests sont nommés par sujet, pas par fichier : on juge par workspace (un fichier de `<ws>/test/` touché).
// Bloquant dans le hook (l'agent écrit le test), avertissement en CI (un refactor pur ne change aucun test).
const TESTABLE =
    /^(apps\/[^/]+\/(engine|services|consumers|publishers|controller|middleware|repositories|utils)\/|packages\/[^/]+\/src\/|apps\/web\/src\/(lib|hooks|components\/(?!ui\/)|features\/))/;
const UNTESTABLE = /(^|\/)(index|env|types|[^/]+\.d)\.tsx?$|\/(constants|interfaces)\/|\/constants\.ts$|^apps\/web\/src\/lib\/(env|auth|session)\.ts$/;
const untested = workspaces.flatMap(({ dir }) => {
    const sources = codeFiles.filter(
        (file) =>
            file.startsWith(`${dir}/`) &&
            TESTABLE.test(file) &&
            !UNTESTABLE.test(file) &&
            !NEXT_FILE.test(file) &&
            addedCode(/\S/, [file]).length > 0,
    );
    return sources.length > 0 && !touched(new RegExp(`^${dir}/test/`)) ? sources : [];
});
if (untested.length > 0) {
    (hook ? failures : warnings).push(
        `Code testable modifié sans aucun test touché dans son workspace (AGENTS.md, « Conventions communes ») : ajoute ou complète le test du comportement dans \`<app>/test/\`, ou justifie l'absence (refactor pur, affichage seul) :\n${untested.join("\n")}`,
    );
}

// Taille et complexité (apps/web/AGENTS.md) : fichier ≤ 150 lignes, fonction de premier niveau ≤ 60 lignes, ≤ 8 props.
// Heuristique sur le format Biome, fichiers modifiés seulement : une fonction va de `function X` en colonne 0 jusqu'à la
// `}` en colonne 0 suivante ; les props se comptent sur les types `…Props` et les types écrits en ligne.
const WEB_LIMITS = { fileLines: 150, functionLines: 60, props: 8 };
const webSources = changed.filter((file) =>
    /^apps\/web\/src\/(?!components\/ui\/|constants\/glossary\.ts$).*\.tsx?$/.test(file),
);
const sizeIssues: string[] = [];
for (const file of webSources) {
    const lines = readFileSync(file, "utf8").split("\n");
    if (lines.length > WEB_LIMITS.fileLines) sizeIssues.push(`${file} : ${lines.length} lignes`);
    let start = -1;
    let name = "";
    lines.forEach((line, i) => {
        const declaration = /^(?:export )?(?:async )?function (\w+)/.exec(line);
        if (start < 0 && declaration) {
            start = i;
            name = declaration[1] ?? "";
        } else if (start >= 0 && line === "}") {
            if (i - start + 1 > WEB_LIMITS.functionLines) sizeIssues.push(`${file}:${start + 1} ${name} : ${i - start + 1} lignes`);
            start = -1;
        }
    });
    const source = lines.join("\n");
    for (const match of source.matchAll(/(?:interface|type) (\w+Props)\b[^{]*\{([^]*?)\n\}/g)) {
        const props = (match[2] ?? "").split("\n").filter((l) => /^\s+\w+\??:/.test(l)).length;
        if (props > WEB_LIMITS.props) sizeIssues.push(`${file} ${match[1]} : ${props} props`);
    }
    // Props typées en ligne : `function X({ a, b }: { a: A; b: B })`, sur une ou plusieurs lignes
    for (const match of source.matchAll(/function (\w+)(?:<[^>]*>)?\(\{[^}]*\}: \{([^}]*)\}\)/g)) {
        const props = (match[2] ?? "").split(/[;\n]/).filter((m) => /^\s*\w+\??:/.test(m)).length;
        if (props > WEB_LIMITS.props) sizeIssues.push(`${file} ${match[1]} : ${props} props (type en ligne)`);
    }
}
if (sizeIssues.length > 0)
    warnings.push(
        `Taille web au-delà des seuils (fichier ${WEB_LIMITS.fileLines} l., fonction ${WEB_LIMITS.functionLines} l., ${WEB_LIMITS.props} props) : découpe ou justifie :\n${sizeIssues.join("\n")}`,
    );

// Écran rendu modifié : la conformité à la maquette se juge en regardant, pas en lisant le diff
const screens = changed.filter((file) => /^apps\/web\/src\/(app|features|components\/(?!ui\/))[^]*\.tsx$/.test(file));
if (screens.length > 0) warnings.push(`UI web modifiée (${screens.join(", ")}) : compare chaque écran touché à sa maquette Figma (étape 5 du skill).`);

if (touched(/^packages\/contracts\//)) {
    const sides = ["apps/backtest-engine/", "apps/core-backend/"].filter((dir) => !changed.some((file) => file.startsWith(dir)));
    warnings.push(
        `Contrat modifié : producteur et consommateur dans le même diff${sides.length ? ` (aucun changement dans ${sides.join(", ")})` : ""}, unité commentée sur chaque champ numérique, services concernés à redémarrer.`,
    );
}

// Déclaration exportée ajoutée dont le nom existe déjà ailleurs : doublon probable (règle « Rangement »)
const declared = addedIn(/^\s*export\s+(default\s+)?(const|function|type|interface|class|enum)\s+\w+/).map((entry) => {
    const [file] = entry.split(" : ");
    const name = entry.match(/(?:const|function|type|interface|class|enum)\s+(\w+)/)![1]!;
    return { file: file!, name };
});
// Exports imposés par Next.js : un par page ou layout, par convention du framework
const FRAMEWORK_EXPORTS = new Set(["metadata", "config", "proxy", "generateMetadata", "dynamic", "revalidate"]);
// Exports imposés par AGENTS.md à chaque app : `process.env` ne se lit que dans l'`env.ts` de l'app, qui exporte `env`
const CONVENTION_EXPORTS = new Set(["env"]);
for (const { file, name } of declared.filter(({ name }) => !FRAMEWORK_EXPORTS.has(name) && !CONVENTION_EXPORTS.has(name))) {
    // Déclarations exportées seulement (pas les imports ni les variables locales) ; git grep -E est en POSIX ERE : pas de \s ni de \b
    const pattern = `^[[:space:]]*export[[:space:]]+(default[[:space:]]+)?(declare[[:space:]]+)?(const|function|type|interface|class|enum)[[:space:]]+${name}([^[:alnum:]_]|$)`;
    const others = (await git("grep", "-lE", "--untracked", pattern, "--", "apps/*.ts", "apps/*.tsx", "packages/*.ts", "packages/*.tsx"))
        .split("\n")
        .filter((other) => other && other !== file && !other.includes("/generated/"));
    if (others.length > 0) warnings.push(`\`${name}\` (${file}) est aussi déclaré dans ${others.join(", ")} : réutilise ou dérive au lieu de dupliquer.`);
}

// --- Rapport

console.log(`Base : ${base} · ${changed.length} fichiers · workspaces vérifiés : ${[...toCheck].join(", ") || "aucun"}\n`);
for (const pass of passes) console.log(`✓ ${pass}`);
for (const warning of warnings) console.log(`\n⚠ ${warning}`);
for (const failure of failures) console.log(`\n✗ ${failure}`);
console.log(`\n${failures.length} échec(s), ${warnings.length} avertissement(s).`);
if (hook && failures.length > 0 && !stopHookActive) {
    // Code 2 : Claude Code refuse de terminer et renvoie ce message à l'agent
    console.error(`verify : ${failures.length} échec(s) à corriger avant de rendre la main.\n\n${failures.join("\n\n")}`);
    process.exit(2);
}
process.exit(failures.length > 0 && !hook ? 1 : 0);
