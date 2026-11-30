import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { PageLayout } from "@/components/page-layout"
import { ProductsPage } from "@/features/structured/products/products-page"

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("navigation.tabs")
    return { title: t("structured") }
}

export default function StructuredRoute() {
    return (
        <PageLayout>
            <ProductsPage />
        </PageLayout>
    )
}
