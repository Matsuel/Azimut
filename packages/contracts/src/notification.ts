import { z } from "zod";
import { EXECUTION_ERROR_CODES } from "./backtest";
import { kafkaEventSchema } from "./event";
import { type Paginated } from "./pagination";
import { PRICING_KINDS } from "./pricing";
import { STRUCTURED_EVENT_TYPES } from "./structured";

export const NOTIFICATION_TOPICS = {
    requested: "notification.requested",
} as const;

export const NOTIFICATION_TYPES = [
    "BACKTEST_COMPLETED",
    "BACKTEST_FAILED",
    "RISK_CONSTRAINT_VIOLATED",
    "PROJECTION_COMPLETED",
    "STRUCTURED_PRODUCT_EVENT",
    "PRICING_COMPLETED",
    "PRICING_FAILED",
] as const;

// Catégories d'onglet de la page Notifications
export const NOTIFICATION_CATEGORIES = ["BACKTESTS", "RISK"] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

// Catégorie de chaque type (D4) : le service la déduit du type, elle n'est jamais transmise
export const NOTIFICATION_CATEGORY_BY_TYPE: Record<NotificationType, NotificationCategory> = {
    BACKTEST_COMPLETED: "BACKTESTS",
    BACKTEST_FAILED: "BACKTESTS",
    PROJECTION_COMPLETED: "BACKTESTS",
    RISK_CONSTRAINT_VIOLATED: "RISK",
    // Rappel, barrière touchée ou échéance proche d'un produit suivi : lus comme des alertes de risque (pas de catégorie dédiée)
    STRUCTURED_PRODUCT_EVENT: "RISK",
    // Calculs de pricing (options, taux, produits structurés) : regroupés avec les backtests, autre calcul long lancé par l'utilisateur
    PRICING_COMPLETED: "BACKTESTS",
    PRICING_FAILED: "BACKTESTS",
};

const backtestRef = {
    backtestId: z.string().min(1),
    // Nom du backtest au moment de la notification
    name: z.string().min(1),
};

// Paramètres par type : valeurs chiffrées seulement, le web rend le texte (D3)
export const backtestCompletedParamsSchema = z.object({
    ...backtestRef,
    // Ratio annuel (0.12 = 12 %/an) : rendement annualisé ; null sous deux points de valeur
    cagr: z.number().nullable(),
    // Sans unité : ratio de Sharpe
    sharpe: z.number().nullable(),
    // Ratio ≥ 0 (0.18 = 18 %) : drawdown maximal, en valeur absolue (le résultat le stocke négatif)
    maxDrawdown: z.number().min(0),
});

export const backtestFailedParamsSchema = z.object({
    ...backtestRef,
    errorCode: z.enum(EXECUTION_ERROR_CODES).nullable(),
});

export const riskConstraintViolatedParamsSchema = z.object({
    ...backtestRef,
    // Ratio ≥ 0 (0.18 = 18 %) : drawdown maximal mesuré
    maxDrawdown: z.number().min(0),
    // Ratio 0..1 (0.15 = 15 %) : limite de drawdown fixée par l'utilisateur
    limit: z.number().min(0).max(1),
});

export const projectionCompletedParamsSchema = z.object({
    ...backtestRef,
    // Entier ≥ 1 : nombre de scénarios simulés
    scenarios: z.number().int().min(1),
    // Ratio 0..1 : probabilité de perte à l'horizon final
    lossProbability: z.number().min(0).max(1),
});

// Fin d'une demande de pricing, terminée ou en échec : le web renvoie vers l'écran du `kind`, sans texte d'erreur (la cause reste dans la demande)
export const pricingNotificationParamsSchema = z.object({
    pricingId: z.string().min(1),
    kind: z.enum(PRICING_KINDS),
});

// Événement du contrat d'un produit structuré suivi (D25) : le web rend le texte selon `event`
export const structuredProductEventParamsSchema = z.object({
    productId: z.string().min(1),
    // Nom du produit au moment de la notification
    name: z.string().min(1),
    event: z.enum(STRUCTURED_EVENT_TYPES),
    // YYYY-MM-DD : date de l'observation ou de l'échéance concernée
    date: z.iso.date(),
});

const notificationBase = {
    userId: z.string().min(1),
    // Clé métier unique (D6) : `<type>:<executionId>`, `<type>:<backtestId>:<limite>` ou `<type>:<productId>:<événement>:<date>` ou `<type>:<pricingId>`
    dedupKey: z.string().min(1),
    // Date ISO 8601 de la transition qui a produit la notification
    occurredAt: z.iso.datetime(),
};

export const notificationRequestedPayloadSchema = z.discriminatedUnion("type", [
    z.object({ ...notificationBase, type: z.literal("BACKTEST_COMPLETED"), params: backtestCompletedParamsSchema }),
    z.object({ ...notificationBase, type: z.literal("BACKTEST_FAILED"), params: backtestFailedParamsSchema }),
    z.object({
        ...notificationBase,
        type: z.literal("RISK_CONSTRAINT_VIOLATED"),
        params: riskConstraintViolatedParamsSchema,
    }),
    z.object({ ...notificationBase, type: z.literal("PROJECTION_COMPLETED"), params: projectionCompletedParamsSchema }),
    z.object({ ...notificationBase, type: z.literal("STRUCTURED_PRODUCT_EVENT"), params: structuredProductEventParamsSchema }),
    z.object({ ...notificationBase, type: z.literal("PRICING_COMPLETED"), params: pricingNotificationParamsSchema }),
    z.object({ ...notificationBase, type: z.literal("PRICING_FAILED"), params: pricingNotificationParamsSchema }),
]);

export const notificationRequestedEventSchema = kafkaEventSchema(notificationRequestedPayloadSchema);

export type NotificationRequestedPayload = z.infer<typeof notificationRequestedPayloadSchema>;

// Notification renvoyée par l'API : même union type/params, plus l'état de lecture
export type NotificationView = NotificationRequestedPayload extends infer P
    ? P extends { type: infer T; params: infer Params }
        ? {
              id: string;
              type: T;
              category: NotificationCategory;
              params: Params;
              // Date ISO 8601
              createdAt: string;
              // Date ISO 8601 ; null tant que non lue
              readAt: string | null;
          }
        : never
    : never;

// Nombres des onglets, indépendants du filtre de la requête (entiers ≥ 0)
export interface NotificationCounts {
    all: number;
    unread: number;
    BACKTESTS: number;
    RISK: number;
}

export interface NotificationList extends Paginated<NotificationView> {
    counts: NotificationCounts;
    // Jours de conservation (D10) : le web l'affiche sans le coder en dur
    retentionDays: number;
}

export const notificationListQuerySchema = z.object({
    category: z.enum(NOTIFICATION_CATEGORIES).optional(),
    unread: z
        .enum(["true", "false"])
        .transform((v) => v === "true")
        .optional(),
});

// Une préférence par catégorie : `false` écarte les notifications de la catégorie (jamais enregistrées ni diffusées)
export const notificationPreferencesSchema = z.object({
    BACKTESTS: z.boolean(),
    RISK: z.boolean(),
});

// Mise à jour partielle : au moins une catégorie, les autres gardent leur valeur
export const notificationPreferencesUpdateSchema = notificationPreferencesSchema
    .partial()
    .refine((v) => Object.keys(v).length > 0, { message: "At least one category" });

export type NotificationPreferences = z.infer<typeof notificationPreferencesSchema>;
export type NotificationPreferencesUpdate = z.infer<typeof notificationPreferencesUpdateSchema>;

// Valeur d'un utilisateur sans ligne de préférences : tout activé
export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = { BACKTESTS: true, RISK: true };
