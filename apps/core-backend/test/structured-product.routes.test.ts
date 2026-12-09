import { afterAll, beforeAll, beforeEach, expect, spyOn, test } from "bun:test"
import { startApp } from "@azimut/http/testing"
import { auth } from "../lib/auth"
import createStructuredProductRoutes from "../routes/structured-product/structured-product.routes"
import StructuredProductService from "../services/structured-product.service"
import { productInput } from "./structured-product.fixture"

let signedIn = true
const session = spyOn(auth.api, "getSession").mockImplementation((async () => (signedIn ? { user: { id: "u1" } } : null)) as never)
const create = spyOn(StructuredProductService.prototype, "create")
const list = spyOn(StructuredProductService.prototype, "list")
const get = spyOn(StructuredProductService.prototype, "get")
const updateDraft = spyOn(StructuredProductService.prototype, "updateDraft")
const rename = spyOn(StructuredProductService.prototype, "rename")
const issue = spyOn(StructuredProductService.prototype, "issue")
const remove = spyOn(StructuredProductService.prototype, "remove")
const revalue = spyOn(StructuredProductService.prototype, "revalue")
const setTracking = spyOn(StructuredProductService.prototype, "setTracking")
const termSheet = spyOn(StructuredProductService.prototype, "termSheet")
const spies = [create, list, get, updateDraft, rename, issue, remove, revalue, setTracking, termSheet]

let app: Awaited<ReturnType<typeof startApp>>
beforeAll(async () => {
    app = await startApp(createStructuredProductRoutes())
})
afterAll(async () => {
    await app.close()
    ;[session, ...spies].forEach((spy) => spy.mockRestore())
})
beforeEach(() => {
    signedIn = true
    spies.forEach((spy) => spy.mockReset())
})

const send = (method: string, path: string, body?: unknown) =>
    app.request(`/api/structured-products${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) })

test("sans session : 401 sur chaque route", async () => {
    signedIn = false

    for (const [method, path] of [["POST", ""], ["GET", ""], ["GET", "/s1"], ["PUT", "/s1"], ["PATCH", "/s1/name"], ["POST", "/s1/issue"], ["POST", "/s1/revalue"], ["GET", "/s1/term-sheet"], ["PATCH", "/s1/tracking"], ["DELETE", "/s1"]]) {
        expect((await send(method!, path!, ["GET", "DELETE"].includes(method!) ? undefined : {})).status).toBe(401)
    }
})

test("POST : 201 avec le DTO, le service reçoit l'utilisateur, le nom et les termes", async () => {
    create.mockResolvedValue({ id: "s1" } as never)

    const response = await send("POST", "", { name: "Mon produit", input: productInput })

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual({ id: "s1" })
    expect(create.mock.calls[0]).toEqual(["u1", "Mon produit", productInput, undefined])

    await send("POST", "", { name: "Mon produit", input: productInput, pricingId: "p1" })
    expect(create.mock.calls[1]).toEqual(["u1", "Mon produit", productInput, "p1"])
})

test("POST et PUT invalides (nom vide ou de plus de 80 caractères, termes absents) : 400 INVALID_STRUCTURED_PRODUCT", async () => {
    for (const body of [{ name: "", input: productInput }, { name: "x".repeat(81), input: productInput }, { name: "ok" }]) {
        const response = await send("POST", "", body)
        expect(response.status).toBe(400)
        expect(((await response.json()) as { code: string }).code).toBe("INVALID_STRUCTURED_PRODUCT")
    }
    expect((await send("PUT", "/s1", { name: "" })).status).toBe(400)
    expect((await send("PATCH", "/s1/name", { name: " " })).status).toBe(400)
    expect(create).not.toHaveBeenCalled()
    expect(updateDraft).not.toHaveBeenCalled()
    expect(rename).not.toHaveBeenCalled()
})

test("GET liste et détail, PUT, PATCH, émission : l'id de l'URL et l'utilisateur de la session arrivent au service", async () => {
    list.mockResolvedValue([] as never)
    get.mockResolvedValue({ id: "s1" } as never)
    updateDraft.mockResolvedValue({ id: "s1" } as never)
    rename.mockResolvedValue({ id: "s1" } as never)
    issue.mockResolvedValue({ id: "s1" } as never)

    expect(await (await send("GET", "")).json()).toEqual([])
    expect((await send("GET", "/s1")).status).toBe(200)
    expect((await send("PUT", "/s1", { name: "Nom", input: productInput })).status).toBe(200)
    expect((await send("PATCH", "/s1/name", { name: "Autre" })).status).toBe(200)
    expect((await send("POST", "/s1/issue")).status).toBe(200)

    expect(list.mock.calls[0]).toEqual(["u1"])
    expect(get.mock.calls[0]).toEqual(["s1", "u1"])
    expect(updateDraft.mock.calls[0]).toEqual(["s1", "u1", "Nom", productInput])
    expect(rename.mock.calls[0]).toEqual(["s1", "u1", "Autre"])
    expect(issue.mock.calls[0]).toEqual(["s1", "u1"])
})

test("DELETE : 204 sans corps", async () => {
    remove.mockResolvedValue(undefined)

    const response = await send("DELETE", "/s1")

    expect(response.status).toBe(204)
    expect(remove.mock.calls[0]).toEqual(["s1", "u1"])
})

test("POST /:id/revalue : 202 avec la demande de pricing à suivre, le service reçoit le produit et l'utilisateur", async () => {
    revalue.mockResolvedValue({ id: "p1", status: "PENDING" } as never)

    const response = await send("POST", "/s1/revalue")

    expect(response.status).toBe(202)
    expect(await response.json()).toEqual({ id: "p1", status: "PENDING" })
    expect(revalue.mock.calls[0]).toEqual(["s1", "u1"])
})

test("PATCH /:id/tracking : 200 avec le DTO, le service reçoit l'interrupteur ; corps invalide : 400 sans appel", async () => {
    setTracking.mockResolvedValue({ id: "s1", autoTracking: true } as never)

    const response = await send("PATCH", "/s1/tracking", { autoTracking: true })

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ id: "s1", autoTracking: true })
    expect(setTracking.mock.calls[0]).toEqual(["s1", "u1", true])

    expect((await send("PATCH", "/s1/tracking", { autoTracking: "oui" })).status).toBe(400)
    expect(setTracking).toHaveBeenCalledTimes(1)
})

test("GET /:id/term-sheet : 200 avec la term sheet, le service reçoit l'id et l'utilisateur", async () => {
    termSheet.mockResolvedValue({ id: "s1", risks: [] } as never)

    const response = await send("GET", "/s1/term-sheet")

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ id: "s1", risks: [] })
    expect(termSheet).toHaveBeenCalledWith("s1", "u1")
})
