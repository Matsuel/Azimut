import { expect, test } from "@playwright/test"

// Le calcul passe par core-backend, Kafka et backtest-engine ; le faux market-service préremplit le cours du sous-jacent de départ.
// Ici on vérifie que chaque étape arrive à l'écran (les chiffres exacts sont testés par l'engine).

const calcul = { timeout: 30_000 }

test("le parcours Structuration price l'autocallable : cartes, réglages, niveaux, payoff, marché et compromis marge · coupon", async ({
    page,
}) => {
    await page.goto("/app/structured")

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
    await page.goto("/app/structured")
    await page.getByRole("tab", { name: /Payoff/ }).click()
    await page.getByRole("tab", { name: "Capital garanti" }).click()

    await expect(page.getByText("Garantie du capital (%)")).toBeVisible()
    await expect(page.getByText("Barrière de protection (%)")).toHaveCount(0)

    await page.getByRole("tab", { name: /Marge/ }).click()
    await expect(page.getByRole("columnheader", { name: "Participation" })).toBeVisible(calcul)
})
