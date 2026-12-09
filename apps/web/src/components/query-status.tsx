"use client"

import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** Bloc `Skeleton` de la place du contenu en chargement ; `className` règle sa hauteur (`h-64` par défaut). */
export function LoadingState({ className }: { className?: string }) {
    const t = useTranslations("common")

    return (
        <Skeleton role="status" aria-busy="true" aria-label={t("loading")} className={cn("h-64 w-full", className)} />
    )
}

interface ErrorStateProps {
    message?: string
    onRetry: () => unknown
    className?: string
}

export function ErrorState({ message, onRetry, className }: ErrorStateProps) {
    const t = useTranslations("common")

    return (
        <div className={cn("flex flex-col items-center justify-center gap-3 text-center", className)}>
            <p className="text-body text-destructive">{message}</p>
            <Button variant="outline" size="sm" onClick={() => onRetry()}>
                {t("retry")}
            </Button>
        </div>
    )
}
