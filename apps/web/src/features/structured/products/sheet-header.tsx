"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { AppAlertDialog } from "@/components/app-alert-dialog"
import { PageHeader } from "@/components/page-layout"
import { StateCard } from "@/components/state-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useApiErrorMessages } from "@/lib/api-error"
import { useFormatters } from "@/lib/format"
import { routes } from "@/lib/routes"
import { PRODUCT_NAME_LENGTH, PRODUCT_STATUS_VARIANTS } from "../constants"
import type { StructuredProductDto } from "../types"
import { copyName, currencyOf } from "../utils"
import { useCreateProduct, useDeleteProduct } from "./product-hook"
import { useRenameProduct, useRevaluation } from "./revaluation-hook"
import { eventDate } from "./sheet-utils"

// Un autocallable émis avec un résultat : seul produit que le moteur rejoue (D24, T-21b)
const canRevalue = ({ status, input, result }: StructuredProductDto) =>
    status === "ISSUED" && input.product === "AUTOCALLABLE" && result !== null

/**
 * En-tête de la fiche produit (maquette 39.2) : nom, badge de statut, description, puis renommer (champ en place, à tout statut), dupliquer en
 * brouillon, revaloriser (produit émis) ou supprimer avec confirmation (produit remboursé). Les refus de l'API s'affichent sous l'en-tête.
 */
export function SheetHeader({ product }: { product: StructuredProductDto }) {
    const f = useFormatters()
    const router = useRouter()
    const t = useTranslations("pages.structured")
    const s = useTranslations("pages.structured.sheet")
    const { errorMessage } = useApiErrorMessages()
    const [name, setName] = useState<string | null>(null)
    const rename = useRenameProduct(product.id)
    const duplicate = useCreateProduct()
    const remove = useDeleteProduct()
    const revaluation = useRevaluation(product.id)
    const failure = rename.error ?? duplicate.error ?? remove.error ?? revaluation.error
    const redeemedOn = eventDate(product, "RECALLED")
    const status = <Badge variant={PRODUCT_STATUS_VARIANTS[product.status]}>{t(`list.status.${product.status}`)}</Badge>
    const description = s(redeemedOn ? "subtitleRedeemed" : "subtitle", {
        product: `${t(`products.${product.input.product}`)}${product.input.basket ? ` ${t(`underlyings.modesShort.${product.input.basket.mode}`)}` : ""}`,
        years: product.input.maturityYears,
        nominal: f.formatPrice(product.input.nominal, currencyOf(product.input)),
        issued: product.issueDate ? f.formatDay(product.issueDate) : "—",
        redeemed: redeemedOn ? f.formatDay(redeemedOn) : "",
    })
    const save = () => name && rename.mutate(name.trim(), { onSuccess: () => setName(null) })

    return (
        <>
            {name === null ? (
                <PageHeader
                    title={product.name}
                    badge={status}
                    description={description}
                    actions={
                        <>
                            <Button variant="ghost" onClick={() => setName(product.name)}>
                                {s("actions.rename")}
                            </Button>
                            <Button
                                variant="outline"
                                disabled={duplicate.isPending}
                                onClick={() =>
                                    duplicate.mutate(
                                        { name: copyName(product.name, t("list.copySuffix")), input: product.input },
                                        { onSuccess: (copy) => router.push(routes.structuredProduct(copy.id)) },
                                    )
                                }
                            >
                                {s("actions.duplicate")}
                            </Button>
                            {product.result && (
                                <Button
                                    variant="outline"
                                    nativeButton={false}
                                    render={<Link href={routes.structuredTermSheet(product.id)} />}
                                >
                                    {s("actions.termSheet")}
                                </Button>
                            )}
                            {canRevalue(product) && (
                                <Button disabled={revaluation.pending} onClick={revaluation.revalue}>
                                    {s(revaluation.pending ? "actions.revaluing" : "actions.revalue")}
                                </Button>
                            )}
                            {product.status === "REDEEMED" && (
                                <AppAlertDialog
                                    trigger={<Button variant="destructive">{s("actions.delete")}</Button>}
                                    title={s("actions.deleteTitle")}
                                    description={s("actions.deleteDescription", { name: product.name })}
                                    variant="destructive"
                                    confirmLabel={s("actions.delete")}
                                    onConfirm={() =>
                                        remove.mutate(product.id, { onSuccess: () => router.push(routes.structured) })
                                    }
                                />
                            )}
                        </>
                    }
                />
            ) : (
                <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <Input
                            aria-label={s("actions.nameLabel")}
                            className="max-w-md"
                            value={name}
                            maxLength={PRODUCT_NAME_LENGTH.max}
                            onChange={(event) => setName(event.target.value)}
                        />
                        <Button
                            disabled={rename.isPending || name.trim().length < PRODUCT_NAME_LENGTH.min}
                            onClick={save}
                        >
                            {s("actions.save")}
                        </Button>
                        <Button variant="outline" onClick={() => setName(null)}>
                            {s("actions.cancel")}
                        </Button>
                        {status}
                    </div>
                    <p className="text-body text-muted-foreground">{s("actions.nameHint")}</p>
                </div>
            )}
            {failure && <StateCard error message={errorMessage(failure)} />}
            {revaluation.failed && <StateCard error message={s("actions.revalueFailed")} />}
        </>
    )
}
