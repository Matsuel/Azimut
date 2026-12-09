import { beforeEach, mock } from "bun:test"
import { GlobalRegistrator } from "@happy-dom/global-registrator"

// URL factice exigée par lib/env.ts
process.env.NEXT_PUBLIC_API_URL ??= "http://localhost:8000/api"

// DOM global pour les tests de composants et de hooks (@testing-library/react)
GlobalRegistrator.register()

// Faux `sonner` unique pour tous les fichiers de test : `mock.module` vaut pour tout le process et `toast` est un singleton, donc un fichier
// qui le remplace ou le modifie casse les autres selon l'ordre d'exécution (TD-82). Ses appels sont vidés avant chaque test, tous fichiers confondus.
const toast = { success: mock(() => ""), error: mock(() => ""), custom: mock(() => ""), dismiss: mock(() => {}) }
mock.module("sonner", () => ({ toast, Toaster: () => null }))
beforeEach(() => {
    for (const fn of Object.values(toast)) fn.mockClear()
})
