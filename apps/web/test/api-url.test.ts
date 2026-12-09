import { expect, test } from "bun:test"
import { resolveApiUrl } from "@/lib/env"

const vars = {
    NEXT_PUBLIC_API_URL: "http://dev.azimut.localtest.me/api",
    API_INTERNAL_URL: "http://core-backend:8000/api",
}

test("le serveur préfère l'adresse interne de l'API", () => {
    expect(resolveApiUrl(true, vars)).toBe("http://core-backend:8000/api")
})

test("le navigateur utilise toujours l'adresse publique", () => {
    expect(resolveApiUrl(false, vars)).toBe("http://dev.azimut.localtest.me/api")
})

test("sans adresse interne, le serveur retombe sur l'adresse publique", () => {
    expect(resolveApiUrl(true, { NEXT_PUBLIC_API_URL: vars.NEXT_PUBLIC_API_URL })).toBe(vars.NEXT_PUBLIC_API_URL)
})
