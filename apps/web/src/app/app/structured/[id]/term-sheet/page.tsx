import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { PageLayout } from "@/components/page-layout"
import { TermSheetPage } from "@/features/structured/term-sheet/term-sheet-page"

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("pages.structured.termSheet")
    return { title: t("metaTitle") }
}

export default async function TermSheetRoute({ params }: PageProps<"/app/structured/[id]/term-sheet">) {
    const { id } = await params
    return (
        <PageLayout>
            <TermSheetPage id={id} />
        </PageLayout>
    )
}
