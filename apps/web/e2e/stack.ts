// Lance la stack E2E, exécute Playwright, puis arrête tout, même en échec :
//   bun run e2e [--skip-build] [arguments de playwright test]
// 1. PostgreSQL et Kafka jetables (docker-compose.yml de ce dossier) ; 2. migrations des bases trading_e2e et
// notifications_e2e ; 3. build du web ; 4. services (faux market-service, core-backend, notification-service, engines,
// web) avec un environnement complet, qui masque les `.env` de dev ; 5. attente que chaque consumer Kafka ait rejoint son
// groupe (un événement publié avant serait perdu : les groupes lisent depuis le dernier offset) ; 6. `playwright test`.
import { parentEnv } from "./env"
import { runStack, services, start, startInfra, step, web, webEnv } from "./services"

const args = Bun.argv.slice(2)
const skipBuild = args.includes("--skip-build")
const playwrightArgs = args.filter((arg) => arg !== "--skip-build")

await runStack(async () => {
    await startInfra()
    if (!skipBuild) await step(["bunx", "next", "build"], web, webEnv)
    for (const service of services) await start(service)
    const exitCode = await Bun.spawn(["bunx", "playwright", "test", ...playwrightArgs], {
        cwd: web,
        env: { ...parentEnv },
        stdout: "inherit",
        stderr: "inherit",
    }).exited
    process.exitCode = exitCode
})
