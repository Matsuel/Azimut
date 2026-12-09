"use client"

import { useTranslations } from "next-intl"
import { InfoHint } from "@/components/info-hint"
import { StateCard } from "@/components/state-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useApiErrorMessages } from "@/lib/api-error"
import type { StructuredProductDto } from "../types"
import { useSetTracking } from "./revaluation-hook"

/**
 * Carte « Suivi automatique » (maquette 39.2, produit émis) : interrupteur d'une revalorisation quotidienne après la clôture (D25). Le plafond par
 * utilisateur et les produits non revalorisables sont refusés par l'API (`409`) : son message s'affiche sous l'interrupteur, qui reste sur la valeur reçue.
 */
export function TrackingCard({ product }: { product: StructuredProductDto }) {
    const t = useTranslations("pages.structured.sheet.tracking")
    const { errorMessage } = useApiErrorMessages()
    const tracking = useSetTracking(product.id)

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col">
                        <Label htmlFor="auto-tracking" className="text-body-medium">
                            <InfoHint entry="structuredAutoTracking">{t("label")}</InfoHint>
                        </Label>
                        <span className="text-small text-muted-foreground">{t("hint")}</span>
                    </div>
                    <Switch
                        id="auto-tracking"
                        checked={product.autoTracking}
                        disabled={tracking.isPending}
                        onCheckedChange={(enabled) => tracking.mutate(enabled)}
                    />
                </div>
                {product.autoTracking && <p className="text-small-medium">{t("next")}</p>}
                {tracking.error && <StateCard error message={errorMessage(tracking.error)} />}
            </CardContent>
        </Card>
    )
}
