import { afterEach, expect, mock, test } from "bun:test"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { NextIntlClientProvider } from "next-intl"
import fr from "../messages/fr.json"

const push = mock()
const refresh = mock()
mock.module("next/navigation", () => ({ useRouter: () => ({ push, refresh, replace: () => {} }) }))
// Client better-auth (frontière HTTP vers core-backend) : `register` simulé, `AuthError` réel conservé
const { AuthError } = await import("../src/features/auth/api")
const register = mock(async () => {})
mock.module("../src/features/auth/api", () => ({ AuthError, login: async () => {}, register }))
const { RegisterForm } = await import("../src/features/auth/register-form")

afterEach(() => {
    cleanup()
    register.mockReset()
    push.mockClear()
})

function fillAndSubmit() {
    render(
        <QueryClientProvider client={new QueryClient()}>
            <NextIntlClientProvider locale="fr" messages={fr}>
                <RegisterForm />
            </NextIntlClientProvider>
        </QueryClientProvider>,
    )
    fireEvent.change(screen.getByLabelText(fr.auth.fields.name), { target: { value: "Ada" } })
    fireEvent.change(screen.getByLabelText(fr.auth.fields.email), { target: { value: "ada@azimut.fr" } })
    fireEvent.change(screen.getByLabelText(fr.auth.fields.password), { target: { value: "secret123" } })
    fireEvent.click(screen.getByRole("button", { name: fr.auth.register.submit }))
}

test("inscription réussie : ouvre le dashboard", async () => {
    fillAndSubmit()

    await waitFor(() => expect(push).toHaveBeenCalledWith("/app"))
})

test("e-mail déjà pris : message traduit, aucune redirection ni rejet non géré", async () => {
    const unhandled = mock()
    process.on("unhandledRejection", unhandled)
    register.mockImplementation(async () => {
        throw new AuthError({ code: "USER_ALREADY_EXISTS" })
    })
    fillAndSubmit()

    expect(await screen.findByText(fr.auth.errors.USER_ALREADY_EXISTS)).toBeTruthy()
    await new Promise((resolve) => setTimeout(resolve, 0))
    process.off("unhandledRejection", unhandled)
    expect(unhandled).not.toHaveBeenCalled()
    expect(push).not.toHaveBeenCalled()
})
