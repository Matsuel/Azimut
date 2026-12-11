"use client"

import { Wrench } from "lucide-react"
import { useTranslations } from "next-intl"
import type { ReactNode } from "react"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { useServerDown } from "./hook"

/**
 * Enveloppe de l'app : sonde le serveur en continu et, s'il ne répond plus, recouvre la page d'un écran de maintenance
 * qui disparaît tout seul au retour du serveur. Les enfants restent montés dessous (formulaires et état conservés).
 */
export function MaintenanceGuard({ children }: { children: ReactNode }) {
    const t = useTranslations("maintenance")
    const down = useServerDown()

    return (
        <>
            {children}
            {down && (
                <div role="alert" className="fixed inset-0 z-50 flex bg-background">
                    <Empty>
                        <EmptyHeader>
                            <EmptyMedia variant="icon">
                                <Wrench />
                            </EmptyMedia>
                            <EmptyTitle>{t("title")}</EmptyTitle>
                            <EmptyDescription>{t("description")}</EmptyDescription>
                        </EmptyHeader>
                    </Empty>
                </div>
            )}
        </>
    )
}
