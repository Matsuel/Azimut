"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { AppAlertDialog } from "@/components/app-alert-dialog"
import { Button } from "@/components/ui/button"

type ProductActionsProps = {
    onSave: () => void
    onIssue: () => void
    pending: boolean // enregistrement ou émission en cours : les deux boutons sont désactivés
    saved: boolean // brouillon ouvert mis à jour : confirmation à côté des boutons
    termSheetHref: string | null // fiche du produit enregistré avec résultat ; `null` avant « Enregistrer » : bouton désactivé
}

/**
 * Boutons de fin de parcours (maquette 39, étape 6) : « Term sheet » ouvre la fiche du produit une fois enregistré, « Enregistrer en brouillon » garde un
 * produit modifiable, « Émettre le produit » en fige les termes après une confirmation.
 */
export function ProductActions({ onSave, onIssue, pending, saved, termSheetHref }: ProductActionsProps) {
    const t = useTranslations("pages.structured.save")

    return (
        <div className="flex flex-wrap items-center justify-end gap-3">
            {saved && (
                <span role="status" className="text-small text-muted-foreground">
                    {t("saved")}
                </span>
            )}
            {termSheetHref ? (
                <Button variant="outline" nativeButton={false} render={<Link href={termSheetHref} />}>
                    {t("termSheet")}
                </Button>
            ) : (
                <Button variant="outline" disabled>
                    {t("termSheet")}
                </Button>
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
