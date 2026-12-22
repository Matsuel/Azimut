/** Sort d'un calcul de risk-engine reçu : écrit sur le résultat, gardé en attente du résultat, ou ignoré. */
export type AnalysisOutcome = "ATTACHED" | "HELD" | "IGNORED"

/**
 * Range un calcul de risk-engine (risque, projection), qui peut arriver avant `backtest.completed` : les topics sont différents, donc sans ordre
 * garanti. `attach` l'écrit sur le résultat ; sans résultat, `hold` le garde sur l'exécution encore active, et `completeExecution` le rattache.
 * `attach` est retenté quand `hold` ne touche aucune ligne : une autre instance a pu écrire le résultat entre les deux. `IGNORED` : rejeu, exécution
 * en échec ou absente. Ne lève pas pour attendre le résultat : le même consommateur lit tous les topics, un rejeu bloquerait `backtest.completed`.
 */
export async function attachOrHold(attach: () => Promise<boolean>, hold: () => Promise<boolean>): Promise<AnalysisOutcome> {
    if (await attach()) return "ATTACHED"
    if (await hold()) return "HELD"
    return (await attach()) ? "ATTACHED" : "IGNORED"
}
