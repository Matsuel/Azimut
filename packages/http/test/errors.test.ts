import { afterAll, beforeAll, expect, spyOn, test } from "bun:test"
import { Logger } from "@azimut/utils"
import {
    AppError,
    BadGatewayError,
    BadRequestError,
    ConflictError,
    ForbiddenError,
    InternalError,
    NotFoundError,
    UnauthorizedError,
} from "../src"
import { startApp } from "../src/testing"

test("chaque erreur porte son statut HTTP, son code et le message anglais du code", () => {
    const cases: [AppError, number, string][] = [
        [new BadRequestError("INVALID_QUERY"), 400, "INVALID_QUERY"],
        [new UnauthorizedError(), 401, "UNAUTHORIZED"],
        [new ForbiddenError(), 403, "ACCESS_DENIED"],
        [new NotFoundError("BACKTEST_NOT_FOUND"), 404, "BACKTEST_NOT_FOUND"],
        [new ConflictError("EXECUTION_IN_PROGRESS"), 409, "EXECUTION_IN_PROGRESS"],
        [new InternalError(), 500, "INTERNAL_ERROR"],
        [new BadGatewayError(), 502, "SERVICE_UNAVAILABLE"],
    ]
    for (const [error, status, code] of cases) {
        expect(error).toBeInstanceOf(AppError)
        expect(error).toMatchObject({ statusCode: status, code })
        expect(error.message.length).toBeGreaterThan(0)
    }
})

let app: Awaited<ReturnType<typeof startApp>>
beforeAll(async () => {
    app = await startApp([
        {
            method: "get",
            path: "/conflict",
            handler: () => {
                throw new ConflictError("EXECUTION_IN_PROGRESS", { executionId: "e1" })
            },
        },
        {
            method: "get",
            path: "/boom",
            handler: () => {
                throw new Error("secret detail")
            },
        },
    ])
})
afterAll(() => app.close())

test("errorMiddleware : AppError → statut et { error, code, ...data }", async () => {
    const response = await app.request("/conflict")
    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({ error: "An execution is already in progress", code: "EXECUTION_IN_PROGRESS", executionId: "e1" })
})

test("errorMiddleware : erreur inattendue → 500 générique, sans le message interne", async () => {
    const response = await app.request("/boom")
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ error: "Internal server error", code: "INTERNAL_ERROR" })
})

test("errorMiddleware : une erreur inattendue est journalisée avec sa route, sans la query string", async () => {
    const error = spyOn(Logger.prototype, "error")
    await app.request("/boom?token=abc")
    expect(error).toHaveBeenCalledWith("Unexpected error", { method: "GET", path: "/boom", error: expect.any(Error) })
    error.mockClear()

    await app.request("/conflict")
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
})

test.each([
    ["JSON illisible", "{", 400],
    ["body trop gros", JSON.stringify({ text: "a".repeat(200_000) }), 413],
])("errorMiddleware : %s, erreur du client et non du serveur", async (_, body, status) => {
    const response = await app.request("/conflict", { method: "POST", body })
    expect(response.status).toBe(status)
    expect(await response.json()).toEqual({ error: "Invalid body", code: "INVALID_BODY" })
})
