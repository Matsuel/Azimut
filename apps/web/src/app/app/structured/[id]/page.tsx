import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { PageLayout } from "@/components/page-layout"
import { ProductPage } from "@/features/structured/products/product-page"

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("pages.structured")
    return { title: t("title") }
}

export default async function StructuredProductRoute({ params }: PageProps<"/app/structured/[id]">) {
    const { id } = await params
    return (
        <PageLayout>
            <ProductPage id={id} />
        </PageLayout>
    )
}
