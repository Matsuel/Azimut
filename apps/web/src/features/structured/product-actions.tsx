"use client"

import { useTranslations } from "next-intl"
import { AppAlertDialog } from "@/components/app-alert-dialog"
import { Button } from "@/components/ui/button"

type ProductActionsProps = {
    onSave: () => void
    onIssue: () => void
    pending: boolean // enregistrement ou émission en cours : les deux boutons sont désactivés
    saved: boolean // brouillon ouvert mis à jour : confirmation à côté des boutons
}

/**
 * Boutons de fin de parcours (maquette 39, étape 6) : « Enregistrer en brouillon » garde un produit modifiable, « Émettre le produit » en fige
 * les termes après une confirmation.
 */
export function ProductActions({ onSave, onIssue, pending, saved }: ProductActionsProps) {
    const t = useTranslations("pages.structured.save")

    return (
        <div className="flex flex-wrap items-center justify-end gap-3">
            {saved && (
                <span role="status" className="text-small text-muted-foreground">
                    {t("saved")}
                </span>
            )}
            <Button variant="outline" disabled={pending} onClick={onSave}>
                {t("draft")}
            </Button>
            <AppAlertDialog
                trigger={<Button disabled={pending}>{t("issue")}</Button>}
                title={t("issueTitle")}
                description={t("issueDescription")}
                confirmLabel={t("issueConfirm")}
                onConfirm={onIssue}
            />
        </div>
    )
}
