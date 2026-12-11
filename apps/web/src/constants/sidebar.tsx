import {
    Activity,
    ArrowUpDown,
    BadgeCheck,
    Bell,
    ChartCandlestick,
    Database,
    FlaskConical,
    GitCompareArrows,
    Layers,
    LayoutDashboard,
    Percent,
    ShieldAlert,
    Sparkles,
    Users,
} from "lucide-react"
import type { Messages } from "next-intl"
import type { ReactNode } from "react"
import { UnreadBadge } from "@/features/notifications/unread-badge"
import { routes } from "@/lib/routes"

// `key` : clé du libellé dans les dictionnaires (`navigation.tabs.<key>`, `navigation.sections.<key>`)
// `badge` : pastille à droite du libellé (ex. compteur de non lues)
export type SidebarTab = { key: keyof Messages["navigation"]["tabs"]; url: string; icon: ReactNode; badge?: ReactNode }

export type SidebarSection = {
    key: keyof Messages["navigation"]["sections"]
    adminOnly: boolean
    tabs: SidebarTab[]
}

// Sections du menu (maquette Figma) : laboratoire, analyse, dérivés, suivi, administration.
// Les pages Optimisation, Paper trading et Rapports existent (routes) mais restent hors menu tant qu'elles n'ont pas de contenu (V2-fix-01) ;
// l'onglet « Alertes » arrive avec sa feature.
export const sidebarSections: SidebarSection[] = [
    {
        key: "laboratory",
        adminOnly: false,
        tabs: [
            { key: "dashboard", url: routes.dashboard, icon: <LayoutDashboard /> },
            { key: "market", url: routes.market, icon: <ChartCandlestick /> },
            { key: "backtests", url: routes.backtests, icon: <FlaskConical /> },
        ],
    },
    {
        key: "analysis",
        adminOnly: false,
        tabs: [
            { key: "compare", url: routes.compare, icon: <GitCompareArrows /> },
            { key: "risk", url: routes.risk, icon: <ShieldAlert /> },
            { key: "projection", url: routes.projection, icon: <Sparkles /> },
        ],
    },
    {
        key: "derivatives",
        adminOnly: false,
        tabs: [
            { key: "rates", url: routes.rates, icon: <Percent /> },
            { key: "options", url: routes.options, icon: <ArrowUpDown /> },
            { key: "structured", url: routes.structured, icon: <Layers /> },
        ],
    },
    {
        key: "followUp",
        adminOnly: false,
        tabs: [{ key: "notifications", url: routes.notifications, icon: <Bell />, badge: <UnreadBadge /> }],
    },
    {
        key: "administration",
        adminOnly: true,
        tabs: [
            { key: "monitoring", url: routes.monitoring, icon: <Activity /> },
            { key: "users", url: routes.users, icon: <Users /> },
            { key: "referenceData", url: routes.referenceData, icon: <Database /> },
        ],
    },
]

// Onglets hors sidebar, ouverts depuis le menu du profil (`NavUser`) ; sans section, donc sans page d'index
export const userTabs: SidebarTab[] = [{ key: "account", url: routes.settings, icon: <BadgeCheck /> }]
