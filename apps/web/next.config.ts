import { join } from "node:path"
import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const nextConfig: NextConfig = {
    reactCompiler: true,
    // Serveur autonome (`.next/standalone`) pour l'image Docker : seuls les fichiers utilisés sont copiés, sans node_modules complet.
    // Racine du dépôt : les dépendances sont hoistées au-dessus de apps/web et les packages internes y vivent
    output: "standalone",
    outputFileTracingRoot: join(import.meta.dirname, "../.."),
    // Paquet du monorepo en TypeScript source (`@azimut/utils/roles`) : Next doit le transpiler
    transpilePackages: ["@azimut/utils"],
}

// Branche `src/i18n/request.ts` (chemin par défaut du plugin)
export default createNextIntlPlugin()(nextConfig)
