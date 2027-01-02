// Jeu de données de la démo : `bun run seed` (racine), la stack lancée et DEMO_PASSWORD dans l'environnement.
import { Logger } from "@azimut/utils";
import { env } from "../env";
import { seedDemo } from "./demo";

const logger = Logger.here();

async function main(): Promise<void> {
    if (!env.DEMO_PASSWORD) throw new Error("DEMO_PASSWORD manquant : mot de passe du compte de démo, 8 caractères au moins");
    await seedDemo({ apiUrl: env.BETTER_AUTH_URL, webUrl: env.WEB_URL, email: env.DEMO_EMAIL, password: env.DEMO_PASSWORD });
    logger.info(`Jeu de démo prêt : ${env.DEMO_EMAIL}`);
}

main().catch((error) => {
    logger.error("Seed failed", { error: error instanceof Error ? error.message : String(error) });
    process.exitCode = 1;
});
