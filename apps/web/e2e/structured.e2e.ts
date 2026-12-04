import { expect, test } from "@playwright/test"

// Le calcul passe par core-backend, Kafka et backtest-engine ; le faux market-service préremplit le cours du sous-jacent de départ.
// Ici on vérifie que chaque étape arrive à l'écran (les chiffres exacts sont testés par l'engine).

const calcul = { timeout: 30_000 }

test("le parcours Structuration price l'autocallable : cartes, réglages, niveaux, payoff, marché et compromis marge · coupon", async ({
    page,
}) => {
    await page.goto("/app/structured/new")

    await expect(page.getByRole("heading", { name: "Constructeur de produit" })).toBeVisible()
    await expect(page.getByText("Produits envisagés")).toBeVisible()
    await expect(page.getByText(/Somme des briques/)).toBeVisible()

    await page.getByRole("tab", { name: /Payoff/ }).click()
    await expect(page.getByText("Payoff et réglages")).toBeVisible()
    await expect(page.getByText("Niveaux en prix")).toBeVisible()
    await expect(page.getByText("Payoff à l’échéance")).toBeVisible(calcul)

    await page.getByRole("tab", { name: /Marché/ }).click()
    await expect(page.getByText("Taux et financement")).toBeVisible()
    await expect(page.getByText("Dividendes et sources")).toBeVisible()

    await page.getByRole("tab", { name: /Marge/ }).click()
    await expect(page.getByText("Compromis marge · coupon", { exact: true })).toBeVisible()
    await expect(page.getByText("Retenue")).toBeVisible(calcul)

    await page.getByRole("tab", { name: /Résultat/ }).click()
    await expect(page.getByText("Décomposition", { exact: true })).toBeVisible(calcul)
    await expect(page.getByText("Payoff à l’échéance")).toBeVisible()
    await expect(page.getByText("Autocallable · dates d’observation")).toBeVisible()
})

test("le capital garanti remplace les réglages de l'autocallable et le coupon par la participation", async ({
    page,
}) => {
    await page.goto("/app/structured/new")
    await page.getByRole("tab", { name: /Payoff/ }).click()
    await page.getByRole("tab", { name: "Capital garanti" }).click()

    await expect(page.getByText("Garantie du capital (%)")).toBeVisible()
    await expect(page.getByText("Barrière de protection (%)")).toHaveCount(0)

    await page.getByRole("tab", { name: /Marge/ }).click()
    await expect(page.getByRole("columnheader", { name: "Participation" })).toBeVisible(calcul)
})

test("un produit s'enregistre en brouillon, se retrouve dans Mes produits puis se supprime après confirmation", async ({
    page,
}) => {
    await page.goto("/app/structured/new")
    await page.getByLabel("Nom du produit").fill("Produit E2E")
    await page.getByRole("tab", { name: /Résultat/ }).click()
    await expect(page.getByText("Décomposition", { exact: true })).toBeVisible(calcul)

    await page.getByRole("button", { name: "Enregistrer en brouillon" }).click()
    await page.waitForURL(/\/app\/structured\/(?!new)[^/]+$/)

    await page.goto("/app/structured")
    await expect(page.getByRole("heading", { name: "Mes produits" })).toBeVisible()
    const row = page.getByRole("row", { name: /Produit E2E/ })
    await expect(row).toBeVisible()
    await expect(row.getByText("Brouillon")).toBeVisible()

    await row.getByRole("button", { name: "Supprimer" }).click()
    await page.getByRole("alertdialog").getByRole("button", { name: "Supprimer" }).click()
    await expect(row).toHaveCount(0)
})

test("un produit enregistré ouvre sa term sheet : synthèse, stress, performance et risques", async ({ page }) => {
    await page.goto("/app/structured/new")
    await page.getByLabel("Nom du produit").fill("Term sheet E2E")
    await page.getByRole("tab", { name: /Résultat/ }).click()
    // La carte Stress s'affiche dès l'étape ; ses lignes n'arrivent qu'avec le résultat calculé : on enregistre alors, sinon le produit n'a pas de résultat
    await expect(page.getByText(/Marché\s*[-−]30/).first()).toBeVisible(calcul)
    // Avant « Enregistrer », la fiche n'existe pas encore
    await expect(page.getByRole("button", { name: "Term sheet" })).toBeDisabled()

    await page.getByRole("button", { name: "Enregistrer en brouillon" }).click()
    await page.waitForURL(/\/app\/structured\/(?!new)[^/]+$/)
    await page.getByRole("tab", { name: /Résultat/ }).click()
    await page.getByRole("button", { name: "Term sheet" }).click()

    await page.waitForURL(/\/term-sheet$/)
    await expect(page.getByRole("heading", { name: /^Term sheet · .*Term sheet E2E/ })).toBeVisible(calcul)
    await expect(page.getByText("Pire stress", { exact: true }).first()).toBeVisible()
    await expect(page.getByText("Caractéristiques", { exact: true })).toBeVisible()
    await expect(page.getByText("Stress · quatre scénarios fixes")).toBeVisible()
    await expect(page.getByText("Scénarios de performance à l’échéance")).toBeVisible()
    await expect(page.getByText("Risques", { exact: true })).toBeVisible()
    await expect(page.getByText("Risque de crédit de l’émetteur")).toBeVisible()

    await page.getByRole("button", { name: "Retour à la fiche produit" }).click()
    await page.waitForURL(/\/app\/structured\/(?!new)[^/]+$/)
})
