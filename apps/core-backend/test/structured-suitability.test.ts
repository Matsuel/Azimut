import { afterAll, beforeAll, expect, spyOn, test } from "bun:test"
import type { StructuredSuitabilityInput } from "@azimut/contracts"
import { startApp } from "@azimut/http/testing"
import { auth } from "../lib/auth"
import createStructuredRoutes from "../routes/structured/structured.routes"
import { assessSuitability } from "../services/structured-suitability.service"

const need: StructuredSuitabilityInput = { view: "NEUTRAL", riskProfile: "BALANCED", need: "INCOME", horizonYears: 5, maxLoss: 0.4 }
const fits = (input: StructuredSuitabilityInput) => Object.fromEntries(assessSuitability(input).products.map(({ product, fit }) => [product, fit]))

test("besoin de revenu, vue neutre, perte tolérée de 40 % : autocallable recommandé, reverse convertible possible, capital garanti peu adapté", () => {
    expect(fits(need)).toEqual({ AUTOCALLABLE: "RECOMMENDED", REVERSE_CONVERTIBLE: "POSSIBLE", CAPITAL_GUARANTEED: "POOR" })
    expect(assessSuitability(need).products.map(({ product }) => product)).toEqual(["AUTOCALLABLE", "REVERSE_CONVERTIBLE", "CAPITAL_GUARANTEED"])
})

test("besoin de protection : le capital garanti est recommandé, avec ses causes", () => {
    const { products } = assessSuitability({ ...need, need: "PROTECTION" })
    const guaranteed = products.find(({ product }) => product === "CAPITAL_GUARANTEED")!

    expect(guaranteed.fit).toBe("RECOMMENDED")
    expect(guaranteed.reasons).toEqual(["CAPITAL_PROTECTED", "PARTICIPATION_TO_RISE"])
    expect(assessSuitability(need).products.find(({ product }) => product === "CAPITAL_GUARANTEED")!.reasons).toContain("NO_COUPON")
})

test("chaque réserve retire un point et se lit dans les causes ; le score ne passe pas sous 0", () => {
    const cautious = assessSuitability({ ...need, view: "CAUTIOUS", riskProfile: "PRUDENT" }).products.find(({ product }) => product === "REVERSE_CONVERTIBLE")!
    expect(cautious.fit).toBe("POOR")
    expect(cautious.reasons).toEqual(expect.arrayContaining(["VIEW_CAUTIOUS", "PROFILE_PRUDENT"]))

    const tightLoss = assessSuitability({ ...need, maxLoss: 0.2, horizonYears: 1, view: "BULLISH" }).products.find(({ product }) => product === "AUTOCALLABLE")!
    expect(tightLoss.fit).toBe("POOR")
    expect(tightLoss.reasons).toEqual(expect.arrayContaining(["LOSS_BELOW_BARRIER", "SHORT_HORIZON", "VIEW_BULLISH_CAPPED"]))

    expect(fits({ ...need, need: "PARTICIPATION", riskProfile: "DYNAMIC" }).CAPITAL_GUARANTEED).toBe("POSSIBLE")
})

let signedIn = true
const session = spyOn(auth.api, "getSession").mockImplementation((async () => (signedIn ? { user: { id: "u1" } } : null)) as never)
let app: Awaited<ReturnType<typeof startApp>>
beforeAll(async () => {
    app = await startApp(createStructuredRoutes())
})
afterAll(async () => {
    await app.close()
    session.mockRestore()
})
const post = (body: unknown) => app.request("/api/structured/suitability", { method: "POST", body: JSON.stringify(body) })

test("POST /api/structured/suitability : 200 avec l'adéquation ; sans session 401 ; saisie invalide 400", async () => {
    const response = await post(need)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(assessSuitability(need))

    const invalid = await post({ ...need, view: "WILD" })
    expect(invalid.status).toBe(400)
    expect(((await invalid.json()) as { code: string }).code).toBe("INVALID_STRUCTURED_SUITABILITY")
    expect((await post({ ...need, maxLoss: 2 })).status).toBe(400)

    signedIn = false
    expect((await post(need)).status).toBe(401)
    signedIn = true
})
