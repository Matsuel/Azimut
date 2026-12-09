import type { User } from "better-auth"
import { GalleryVerticalEnd } from "lucide-react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { NavUser } from "@/components/nav-user"
import { SidebarNav } from "@/components/sidebar-nav"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar"
import { sidebarSections } from "@/constants/sidebar"
import { routes } from "@/lib/routes"

interface AppSidebarProps {
    user: User
    isAdmin: boolean // affiche les sections `adminOnly` ; l'accès reste vérifié par le layout `(admin)`
}

/** Sidebar repliable de l'app : marque, sections du menu visibles pour le rôle, profil et choix du thème. */
export function AppSidebar({ user, isAdmin }: AppSidebarProps) {
    const t = useTranslations("navigation")
    const sections = sidebarSections.filter((section) => !section.adminOnly || isAdmin)

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="py-2.5">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" render={<Link href={routes.dashboard} />}>
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                                <GalleryVerticalEnd className="size-4" />
                            </div>
                            <span className="grid text-left">
                                <span className="text-body-semibold">Azimut</span>
                                <span className="truncate text-small text-muted-foreground">{t("tagline")}</span>
                            </span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent className="py-0.5">
                {sections.map((section) => (
                    <SidebarNav key={section.key} section={section} />
                ))}
            </SidebarContent>
            <SidebarFooter className="flex-row items-center group-data-[collapsible=icon]:flex-col">
                <NavUser user={user} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
