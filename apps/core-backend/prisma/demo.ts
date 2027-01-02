import type { StructuredInput } from "@azimut/contracts";
import { Logger } from "@azimut/utils";

const logger = Logger.here();

// Dates fixes : deux passages donnent le même jeu, quel que soit le jour
const PERIOD = { start: "2015-01-02", end: "2024-12-31" };
const STRATEGY = {
    investmentMode: "RECURRING",
    initialAmount: 10_000,
    recurringAmount: 200,
    rebalanceFrequency: "YEARLY",
    fee: 0.1,
    benchmarkSymbol: "URTH",
};
const allocation = (apple: number, microsoft: number) => [
    { symbol: "AAPL", weight: apple },
    { symbol: "MSFT", weight: microsoft },
];

/** Backtests de la démo, reconnus par leur nom : deux allocations à comparer, puis deux dates de départ de la première. */
const BACKTESTS = [
    { path: "/backtest", body: { ...STRATEGY, ...PERIOD, name: "Démo · 60 % Apple, 40 % Microsoft", allocations: allocation(60, 40) } },
    { path: "/backtest", body: { ...STRATEGY, ...PERIOD, name: "Démo · 20 % Apple, 80 % Microsoft", allocations: allocation(20, 80) } },
    {
        path: "/backtest/batch",
        body: { ...STRATEGY, end: PERIOD.end, startDates: ["2018-01-02", "2021-01-04"], name: "Démo · départ 2018 ou 2021", allocations: allocation(60, 40) },
    },
];

// Valeurs de marché figées : le prix du produit ne dépend pas du jour de la démo
const PRODUCT: { name: string; input: StructuredInput } = {
    name: "Démo · capital garanti 5 ans",
    input: {
        product: "CAPITAL_GUARANTEED",
        underlying: "^STOXX50E",
        nominal: 10_000,
        maturityYears: 5,
        rate: 0.03,
        volatility: 0.18,
        dividendYield: 0.03,
        valueDate: "2027-01-04",
        guarantee: 1,
        callStrike: 1,
        targetMargin: 0.02,
    },
};

const POLL_MS = 1_000;
// Première lecture des cours chez le fournisseur comprise
const RESULT_TIMEOUT_MS = 180_000;

export interface DemoAccount {
    /** Adresse de core-backend, sans `/api`. */
    apiUrl: string;
    /** Origine du web, exigée par better-auth. */
    webUrl: string;
    email: string;
    password: string;
}

interface BacktestSummary {
    id: string;
    name: string;
    executions: { status: string }[];
}

/**
 * Crée le compte et le jeu de données de la démo par l'API : les règles métier s'appliquent et chaque chiffre vient des moteurs.
 * Relancée, elle ne recrée rien ; un backtest resté en échec est relancé. Lève si le mot de passe ne correspond pas au compte
 * existant ou si un calcul n'aboutit pas en 3 minutes.
 */
export async function seedDemo({ apiUrl, webUrl, email, password }: DemoAccount): Promise<void> {
    let cookie = "";
    const request = (method: string, path: string, body?: unknown) =>
        fetch(`${apiUrl}/api${path}`, {
            method,
            headers: { "Content-Type": "application/json", Origin: webUrl, cookie },
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    const call = async <T>(method: string, path: string, body?: unknown): Promise<T> => {
        const response = await request(method, path, body);
        if (!response.ok) throw new Error(`${method} ${path} : ${response.status} ${await response.text()}`);
        return (await response.json()) as T;
    };

    let session = await request("POST", "/auth/sign-in/email", { email, password });
    if (!session.ok) session = await request("POST", "/auth/sign-up/email", { name: "Démo", email, password });
    if (!session.ok) throw new Error(`Connexion impossible (${session.status}) : ${email} existe déjà avec un autre mot de passe que DEMO_PASSWORD ?`);
    cookie = session.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");

    const demoNames = new Set(BACKTESTS.map(({ body }) => body.name));
    const list = async () =>
        (await call<{ data: BacktestSummary[] }>("GET", "/backtest?page=1&pageSize=100")).data.filter(({ name }) => demoNames.has(name));

    const existing = await list();
    for (const { path, body } of BACKTESTS) {
        if (existing.some(({ name }) => name === body.name)) continue;
        await call("POST", path, body);
        logger.info(`Backtest créé : ${body.name}`);
    }
    for (const { id, name, executions } of existing) {
        if (executions[0]?.status !== "FAILED") continue;
        await call("POST", `/backtest/${id}/executions`);
        logger.info(`Backtest relancé : ${name}`);
    }

    const products = await call<{ name: string }[]>("GET", "/structured-products");
    if (!products.some(({ name }) => name === PRODUCT.name)) {
        const { id } = await call<{ id: string }>("POST", "/pricing", { kind: "STRUCTURED", structured: PRODUCT.input });
        await settled("pricing", async () => [(await call<{ status: string }>("GET", `/pricing/${id}`)).status]);
        await call("POST", "/structured-products", { ...PRODUCT, pricingId: id });
        logger.info(`Produit créé : ${PRODUCT.name}`);
    }

    await settled("backtests", async () => (await list()).map(({ executions }) => executions[0]?.status ?? "PENDING"));
}

/** Attend que tous les statuts soient `COMPLETED` ; lève au premier `FAILED` ou après `RESULT_TIMEOUT_MS`. */
async function settled(label: string, statuses: () => Promise<string[]>): Promise<void> {
    const deadline = Date.now() + RESULT_TIMEOUT_MS;
    while (Date.now() < deadline) {
        const current = await statuses();
        if (current.includes("FAILED")) throw new Error(`${label} : calcul en échec`);
        if (current.every((status) => status === "COMPLETED")) return;
        await Bun.sleep(POLL_MS);
    }
    throw new Error(`${label} : calcul non terminé après ${RESULT_TIMEOUT_MS / 1000} s, les moteurs tournent-ils ?`);
}
