"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { SymbolCell } from "@/components/data-table/cells"
import { PageHeader } from "@/components/page-layout"
import { Button } from "@/components/ui/button"
import { routes } from "@/lib/routes"
import { useMarketProfile } from "./hook"
import { PriceChart } from "./price-chart"
import { SymbolDescription } from "./symbol-description"
import { SymbolSheet } from "./symbol-sheet"

export function SymbolDetail({ symbol }: { symbol: string }) {
    const t = useTranslations("market.sheet")
    // Sans profil (chargement, erreur) l'en-tête garde le symbole seul et la page reste utilisable
    const { data: profile } = useMarketProfile(symbol)

    return (
        <>
            <PageHeader
                leading={<SymbolCell symbol={symbol} name={profile?.name} logoUrl={profile?.logoUrl} size="lg" />}
                actions={
                    <>
                        <Button
                            variant="outline"
                            nativeButton={false}
                            render={<Link href={routes.symbolOptions(symbol)} />}
                        >
                            {t("optionTrigger")}
                        </Button>
                        <SymbolSheet symbol={symbol} />
                    </>
                }
            />

            <SymbolDescription description={profile?.description} />

            <PriceChart symbol={symbol} />
        </>
    )
}
