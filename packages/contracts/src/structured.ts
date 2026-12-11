import { z } from "zod";

// Produits structurés pricés par le pipeline `pricing.*` (kind STRUCTURED, 21)
export const STRUCTURED_PRODUCTS = ["CAPITAL_GUARANTEED", "REVERSE_CONVERTIBLE", "AUTOCALLABLE"] as const;

// Bornes de la maturité, en années entières : l'autocallable observe une fois par an (D6)
export const STRUCTURED_MATURITY_BOUNDS = { min: 1, max: 10 } as const;

// Panier (D13) : 2 à 5 sous-jacents, le payoff, la barrière et le rappel suivent l'agrégat choisi
export const STRUCTURED_BASKET_SIZE = { min: 2, max: 5 } as const;
export const STRUCTURED_BASKET_MODES = ["WORST_OF", "BEST_OF", "AVERAGE"] as const;

// Fréquence d'observation de l'autocallable (D18) ; les observations par an sont 1, 2 et 4
export const STRUCTURED_OBSERVATION_FREQUENCIES = ["ANNUAL", "SEMI_ANNUAL", "QUARTERLY"] as const;

// Observations par an pour chaque fréquence
export const STRUCTURED_OBSERVATIONS_PER_YEAR = { ANNUAL: 1, SEMI_ANNUAL: 2, QUARTERLY: 4 } as const;

// Briques d'un produit : l'obligation et l'option dont le total fait la juste valeur
export const STRUCTURED_BRICK_TYPES = ["ZERO_COUPON", "CALL", "BOND", "PUT", "AUTOCALL_NET_COUPONS"] as const;

// Sous-jacent d'un panier : ses valeurs de marché, saisies ou préremplies depuis market-service (D13)
export const basketUnderlyingSchema = z.object({
    symbol: z.string().trim().min(1),
    // Devise du sous-jacent (> 0) : cours initial
    spot: z.number().gt(0),
    // Ratio annuel (0.18 = 18 %)
    volatility: z.number().gt(0).max(5),
    // Ratio annuel continu (0.03 = 3 %)
    dividendYield: z.number().min(0).max(1),
    // Devise de cotation (EUR, USD…), lue par le web sur market-service : tous les sous-jacents d'un panier partagent la même (D13, change hors périmètre) ; absente d'un panier antérieur à D13
    currency: z.string().trim().min(1).optional(),
    // Ratio (0.4 = 40 %) : poids du sous-jacent dans la moyenne du panier (D35) ; sans effet en pire-de et meilleur-de ; absent : poids égaux. Tous présents (somme = 1) ou tous absents
    weight: z.number().gt(0).max(1).optional(),
});

export const basketSchema = z.object({
    mode: z.enum(STRUCTURED_BASKET_MODES),
    underlyings: z.array(basketUnderlyingSchema).min(STRUCTURED_BASKET_SIZE.min).max(STRUCTURED_BASKET_SIZE.max),
    // Corrélations des rendements entre sous-jacents, dans l'ordre de `underlyings` : matrice carrée symétrique de diagonale 1, de −1 à 1. Définie positive : l'engine le vérifie (Cholesky). Contrôle de forme dans `structuredInputSchema`
    correlations: z.array(z.array(z.number().min(-1).max(1))),
});

const commonInput = {
    // Symbole du sous-jacent (market-service) : le produit est calculé en pourcentage du niveau initial, le cours n'entre pas dans le prix ; ce sont la volatilité, le dividende et le taux, lus sur le marché par le web, qui le déterminent
    underlying: z.string().trim().min(1),
    // EUR (> 0) : nominal ; le prix client est le nominal à 100 % (D5), jamais saisi
    nominal: z.number().gt(0),
    // Années entières entre STRUCTURED_MATURITY_BOUNDS.min et .max
    maturityYears: z.number().int().min(STRUCTURED_MATURITY_BOUNDS.min).max(STRUCTURED_MATURITY_BOUNDS.max),
    // Ratio annuel composé (0.03 = 3 %) : taux d'actualisation du zéro-coupon et des coupons
    rate: z.number().min(0).max(1),
    // Ratio annuel (0.18 = 18 %) : volatilité du sous-jacent
    volatility: z.number().gt(0).max(5),
    // Ratio annuel continu (0.03 = 3 %) : rendement des dividendes du sous-jacent, que le produit ne perçoit pas : il abaisse le forward, donc le prix du call et la participation
    dividendYield: z.number().min(0).max(1),
    // Date de départ, YYYY-MM-DD : ne date que les observations, jamais le prix
    valueDate: z.iso.date(),
    // Devise du sous-jacent (> 0) : cours initial. Requis par les niveaux en prix (D14, D27) ; seul le panier en porte un par sous-jacent
    spot: z.number().gt(0).optional(),
    // Panier de 2 à 5 sous-jacents (D13) : volatilité, dividende et cours viennent alors du panier ; `underlying`, `volatility` et `dividendYield` ci-dessus ne servent plus qu'au libellé (D30)
    basket: basketSchema.optional(),
    // Ratio du nominal (0.04 = 4 %) : marge visée (D12). Présente, le prix client et la condition offerte (participation, coupon) sont calculés par l'engine ; absente, le comportement livré (D5, D10)
    targetMargin: z.number().min(0).max(0.5).optional(),
    // Points de base (150 = 1,5 %) : spread de financement de l'émetteur, le zéro-coupon est escompté à taux + spread (D17) ; 0 si absent
    fundingSpreadBps: z.number().min(0).max(1000).optional(),
    // Ratio du nominal : coût de couverture saisi, retranché de la marge pour la marge nette (D20) ; 0 si absent
    hedgingCost: z.number().min(0).max(1).optional(),
};

export const capitalGuaranteedInputSchema = z.object({
    product: z.literal("CAPITAL_GUARANTEED"),
    ...commonInput,
    // Ratio du nominal (1 = 100 %) : capital rendu à l'échéance
    guarantee: z.number().gt(0).max(1),
    // Ratio du niveau initial (1 = à la monnaie) : strike du call de participation
    callStrike: z.number().gt(0).max(2),
    // Devise du sous-jacent : strike en prix (D27), remplace `callStrike` ; exige `spot`, un seul sous-jacent
    callStrikePrice: z.number().gt(0).optional(),
});

export const reverseConvertibleInputSchema = z.object({
    product: z.literal("REVERSE_CONVERTIBLE"),
    ...commonInput,
    // Ratio annuel du nominal (0.04 = 4 %) : coupon versé chaque année ; requis sans `targetMargin`, ignoré avec elle (D12, D30)
    couponRate: z.number().gt(0).max(1).optional(),
    // Ratio du niveau initial (1 = à la monnaie) : strike du put vendu
    putStrike: z.number().gt(0).max(2),
    // Devise du sous-jacent : strike en prix (D27), remplace `putStrike` ; exige `spot`, un seul sous-jacent
    putStrikePrice: z.number().gt(0).optional(),
});

export const autocallableInputSchema = z.object({
    product: z.literal("AUTOCALLABLE"),
    ...commonInput,
    // Ratio annuel du nominal (0.06 = 6 %) : coupon cumulé à chaque année écoulée, versé au rappel ou à l'échéance ; requis sans `targetMargin`, ignoré avec elle (D12, D30)
    couponRate: z.number().gt(0).max(1).optional(),
    // Ratio du niveau initial (1 = 100 %) : seuil de rappel observé chaque année
    recallLevel: z.number().gt(0).max(2),
    // Ratio du niveau initial (0.6 = 60 %) : barrière de protection du capital, observée à l'échéance
    protectionBarrier: z.number().gt(0).max(1),
    // Devise du sous-jacent : seuil de rappel en prix (D27), remplace `recallLevel` ; exige `spot`, un seul sous-jacent
    recallPrice: z.number().gt(0).optional(),
    // Devise du sous-jacent : barrière en prix (D27), remplace `protectionBarrier` ; exige `spot`, un seul sous-jacent
    protectionBarrierPrice: z.number().gt(0).optional(),
    // Fréquence d'observation du rappel (D18) ; ANNUAL si absente, comme le produit livré
    observationFrequency: z.enum(STRUCTURED_OBSERVATION_FREQUENCIES).optional(),
    // true si absent (D28) : le coupon cumulé de toutes les périodes écoulées est versé au rappel ; false : seulement celui de la période du rappel
    memoryCoupon: z.boolean().optional(),
    // Nombre d'observations (≥ 0) sans rappel possible depuis le départ (D18) ; 0 si absent
    nonCallObservations: z.number().int().min(0).max(39).optional(),
});

/**
 * Contrôles entre champs, sur l'union plutôt que sur chaque produit (les schémas de produit restent des objets simples) : niveaux en
 * prix (D27), coupon ou marge cible (D12), forme de la matrice de corrélations et devise unique du panier (D13), période de non-rappel. La définie-positivité de la matrice reste à l'engine.
 */
export const structuredInputSchema = z
    .discriminatedUnion("product", [capitalGuaranteedInputSchema, reverseConvertibleInputSchema, autocallableInputSchema])
    .superRefine((input, ctx) => {
        const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });

        const prices = [input.product === "CAPITAL_GUARANTEED" && input.callStrikePrice, input.product === "REVERSE_CONVERTIBLE" && input.putStrikePrice];
        if (input.product === "AUTOCALLABLE") prices.push(input.recallPrice, input.protectionBarrierPrice);
        if (prices.some((price) => typeof price === "number")) {
            if (input.basket) issue("basket", "Price levels apply to a single underlying (D27)");
            if (input.spot === undefined) issue("spot", "Price levels need the spot");
        }

        if ((input.product === "REVERSE_CONVERTIBLE" || input.product === "AUTOCALLABLE") && input.couponRate === undefined && input.targetMargin === undefined) {
            issue("couponRate", "Coupon rate is required without a target margin (D12)");
        }

        const { basket } = input;
        if (basket) {
            const currencies = new Set(basket.underlyings.map(({ currency }) => currency).filter((currency) => currency !== undefined));
            if (currencies.size > 1) issue("basket", "Underlyings of a basket must share one currency (D13)");
            const weights = basket.underlyings.map(({ weight }) => weight);
            const given = weights.filter((weight) => weight !== undefined);
            const total = given.reduce((sum, weight) => sum + weight, 0);
            if (given.length > 0 && (given.length !== weights.length || Math.abs(total - 1) > 1e-6)) issue("basket", "Weights must be given for every underlying and sum to 1 (D35)");
            const size = basket.underlyings.length;
            const square = basket.correlations.length === size && basket.correlations.every((row) => row.length === size);
            const unit = square && basket.correlations.every((row, i) => row[i] === 1);
            const symmetric = square && basket.correlations.every((row, i) => row.every((value, j) => value === basket.correlations[j]![i]));
            if (!square || !unit || !symmetric) issue("basket", "Correlations must be a square symmetric matrix with a unit diagonal");
        }

        if (input.product === "AUTOCALLABLE" && input.nonCallObservations !== undefined) {
            const perYear = STRUCTURED_OBSERVATIONS_PER_YEAR[input.observationFrequency ?? "ANNUAL"];
            if (input.nonCallObservations >= input.maturityYears * perYear) issue("nonCallObservations", "Non-call period must leave at least one observation");
        }
    });

// Brique du produit
export const structuredBrickSchema = z.object({
    type: z.enum(STRUCTURED_BRICK_TYPES),
    // EUR : valeur de la brique, négative pour une vente (put vendu)
    value: z.number(),
    // Ratio du nominal : value / nominal
    ratio: z.number(),
});

// Point du payoff à l'échéance, pour le nominal
export const structuredPayoffPointSchema = z.object({
    // Ratio (−0.5 = −50 %) : variation du sous-jacent entre le départ et l'échéance
    underlyingChange: z.number(),
    // EUR : montant total reçu à l'échéance (capital et coupons)
    payoff: z.number(),
});

// Observation de l'autocallable, avant l'échéance
export const autocallObservationSchema = z.object({
    // Année entière de l'observation, arrondie au-dessus avec une fréquence infra-annuelle (D18)
    year: z.number().int().min(1),
    // Rang de l'observation depuis le départ (1 = première) ; absent d'un résultat antérieur à D18, où il vaut `year`
    index: z.number().int().min(1).optional(),
    // YYYY-MM-DD : valueDate + (rang / observations par an) ans
    date: z.iso.date(),
    // Ratio du niveau initial : seuil de rappel
    recallLevel: z.number(),
    // Ratio du nominal : coupon cumulé versé en cas de rappel à cette date
    cumulativeCoupon: z.number(),
    // Ratio : part des trajectoires rappelées à cette date, pas avant
    recallProbability: z.number().min(0).max(1),
});

// Sensibilité par sous-jacent du panier (D20), de l'engine par bump and reprice à tirages identiques
export const structuredSensitivitySchema = z.object({
    symbol: z.string(),
    // EUR : variation de la juste valeur du produit pour une hausse de 1 % du sous-jacent (delta en devise)
    delta: z.number(),
    // EUR : variation de la juste valeur pour +1 point de volatilité (0,01) de ce sous-jacent
    vega: z.number(),
});

export const structuredRiskSchema = z.object({
    underlyings: z.array(structuredSensitivitySchema).min(1),
    // EUR : variation de la juste valeur pour +10 points de corrélation en moyenne entre les sous-jacents (D31) ; null pour un sous-jacent unique
    correlationSensitivity: z.number().nullable(),
    // EUR : coût de couverture saisi (`hedgingCost` × nominal)
    hedgingCost: z.number(),
    // EUR : marge − coût de couverture
    netMargin: z.number(),
    // Ratio du prix client
    netMarginRatio: z.number(),
});

// Scénarios de stress (V1-22 D1) : un choc à la fois, conditions offertes fixes ; l'ordre est celui de l'écran
export const STRUCTURED_STRESS_IDS = ["MARKET", "VOLATILITY", "RATE", "TIME"] as const;
// OK : le choc est repricé ; UNAVAILABLE : il n'a pas de sens pour ce produit (+1 an écoulé avec une échéance d'un an ou moins), jamais une erreur
export const STRUCTURED_STRESS_STATUSES = ["OK", "UNAVAILABLE"] as const;

export const structuredStressRowSchema = z.object({
    id: z.enum(STRUCTURED_STRESS_IDS),
    status: z.enum(STRUCTURED_STRESS_STATUSES),
    // MARKET : ratio (−0.3 = −30 % de chaque sous-jacent) ; VOLATILITY : points de volatilité en ratio (0.1 = +10 points) ; RATE : points de taux en ratio (0.01 = +1 point) ; TIME : années écoulées (1)
    shock: z.number(),
    // VOLATILITY : volatilité (moyenne des sous-jacents d'un panier) avant et après le choc, ratio annuel ; RATE : taux avant et après, ratio annuel composé ; absents des autres scénarios
    from: z.number().optional(),
    to: z.number().optional(),
    // Devise du nominal : juste valeur après le choc ; null si UNAVAILABLE
    price: z.number().nullable(),
    // Devise du nominal : price − juste valeur de référence ; null si UNAVAILABLE
    change: z.number().nullable(),
    // Ratio de la juste valeur de référence : change ÷ référence ; null si UNAVAILABLE
    changeRatio: z.number().nullable(),
});

export const structuredStressSchema = z.object({
    // Devise du nominal : juste valeur sans choc, celle du résultat
    reference: z.number(),
    scenarios: z.array(structuredStressRowSchema).length(STRUCTURED_STRESS_IDS.length),
});

// Scénarios de performance à l'échéance (V1-22 D4) : niveau final du sous-jacent, fixe
export const STRUCTURED_PERFORMANCE_IDS = ["UNFAVORABLE", "NEUTRAL", "FAVORABLE"] as const;

export const structuredPerformanceRowSchema = z.object({
    id: z.enum(STRUCTURED_PERFORMANCE_IDS),
    // Ratio (−0.2 = −20 %) : variation de chaque sous-jacent entre le départ et l'échéance
    underlyingChange: z.number(),
    // Années entre le départ et le remboursement : l'échéance, ou la première observation de rappel d'un autocallable rappelé
    years: z.number().gt(0),
    // Devise du nominal : montant reçu au remboursement (capital et coupons), non actualisé
    redemption: z.number(),
    // Ratio annuel composé : (remboursement ÷ nominal)^(1 ÷ années) − 1
    annualReturn: z.number(),
});

// Niveaux d'un sous-jacent en prix (D34), ramenés du ratio du niveau initial par l'engine : le web n'effectue aucune conversion
export const structuredLevelsSchema = z.object({
    symbol: z.string(),
    // Devise du sous-jacent : cours initial
    initial: z.number(),
    // Devise du sous-jacent : strike du call (capital garanti) ou du put vendu (reverse convertible)
    strike: z.number().optional(),
    // Devise du sous-jacent : seuil de rappel (autocallable)
    recall: z.number().optional(),
    // Devise du sous-jacent : barrière de protection du capital (autocallable)
    protection: z.number().optional(),
});

// Statut d'une ligne du compromis marge · coupon (D33)
export const STRUCTURED_TRADE_OFF_STATUSES = ["SELECTED", "POSSIBLE", "UNREACHABLE"] as const;

// Ligne du compromis marge · coupon : ce que l'engine offrirait pour une autre marge, mêmes hypothèses de marché (D33)
export const structuredTradeOffRowSchema = z.object({
    // Ratio du nominal : marge visée de la ligne
    targetMargin: z.number(),
    // EUR : juste valeur visée, nominal × (1 − marge)
    fairValue: z.number(),
    // Ratio annuel du nominal : coupon offert (reverse convertible, autocallable) ; absent d'une ligne inatteignable et du capital garanti
    couponRate: z.number().optional(),
    // Ratio du nominal : coupon par période d'observation (autocallable)
    periodCoupon: z.number().optional(),
    // Ratio : participation à la hausse (capital garanti) ; absente d'une ligne inatteignable
    participation: z.number().optional(),
    status: z.enum(STRUCTURED_TRADE_OFF_STATUSES),
});

const commonResult = {
    // EUR : somme des briques (rendue telle quelle, jamais recalculée côté web)
    fairValue: z.number(),
    // Ratio du nominal
    fairValueRatio: z.number(),
    // EUR : nominal à 100 % (D5) ; avec une marge cible, prix déduit par l'engine (D12)
    clientPrice: z.number(),
    // EUR : prix client − juste valeur (D4) ; négatif si le coupon dépasse ce que la juste valeur finance
    margin: z.number(),
    // Ratio du prix client
    marginRatio: z.number(),
    bricks: z.array(structuredBrickSchema).min(1),
    // De −50 % à +60 % du sous-jacent, par pas de 5 points
    payoff: z.array(structuredPayoffPointSchema).min(2),
    // Corrélations utilisées, dans l'ordre du panier (D13) ; absent d'un sous-jacent unique ou d'un résultat antérieur
    correlations: z.array(z.array(z.number())).optional(),
    // Risque du produit (D20) ; absent d'un résultat antérieur : l'écran affiche un tiret
    risk: structuredRiskSchema.optional(),
    // Niveaux en prix par sous-jacent, dans l'ordre du panier (D34) ; absent sans cours en entrée ou d'un résultat antérieur
    levels: z.array(structuredLevelsSchema).optional(),
    // Ratio annuel composé : taux d'actualisation du zéro-coupon, taux + spread de financement (D17, D34) ; absent d'un résultat antérieur
    discountRate: z.number().optional(),
    // Compromis marge · coupon (D33), trié par marge croissante ; présent seulement avec une marge cible
    tradeOff: z.array(structuredTradeOffRowSchema).optional(),    // Stress de produit (V1-22 D3) ; absent d'un résultat antérieur : l'écran affiche un tiret
    stress: structuredStressSchema.optional(),
    // Scénarios de performance à l'échéance (V1-22 D4), du plus défavorable au plus favorable ; absent d'un résultat antérieur
    performance: z.array(structuredPerformanceRowSchema).length(STRUCTURED_PERFORMANCE_IDS.length).optional(),
};

export const capitalGuaranteedResultSchema = z.object({
    product: z.literal("CAPITAL_GUARANTEED"),
    ...commonResult,
    // EUR : nominal − zéro-coupon − marge, consacré à l'achat du call (D2)
    optionBudget: z.number(),
    // EUR : prix d'un call sur le nominal au strike demandé (Black-Scholes)
    callPrice: z.number(),
    // Ratio : budget / prix du call, part de la hausse reçue
    participation: z.number(),
});

export const reverseConvertibleResultSchema = z.object({
    product: z.literal("REVERSE_CONVERTIBLE"),
    ...commonResult,
    // EUR : prix du put vendu sur le nominal (Black-Scholes), prime encaissée par l'investisseur
    putPrice: z.number(),
    // Ratio annuel du nominal : coupon effectif, celui saisi ou celui qui donne la marge cible (D12)
    couponRate: z.number().optional(),
});

export const autocallableResultSchema = z.object({
    product: z.literal("AUTOCALLABLE"),
    ...commonResult,
    // Ratio annuel du nominal : coupon effectif, celui saisi ou celui qui donne la marge cible (D12)
    couponRate: z.number().optional(),
    // Ratio du nominal : coupon versé par période d'observation, `couponRate` ÷ observations par an (D34) ; absent d'un résultat antérieur
    periodCoupon: z.number().optional(),
    // EUR : erreur standard du prix simulé
    standardError: z.number().min(0),
    paths: z.number().int().gt(0),
    seed: z.number().int(),
    // Une ligne par année avant l'échéance
    observations: z.array(autocallObservationSchema),
    // Ratio : part des trajectoires qui arrivent à l'échéance sans rappel
    maturityProbability: z.number().min(0).max(1),
    // Ratio : part des trajectoires rappelées avant l'échéance (1 − maturityProbability)
    recallProbability: z.number().min(0).max(1),
    // YYYY-MM-DD : valueDate + maturityYears ans, date de la dernière observation
    maturityDate: z.iso.date(),
    // Ratio du nominal : coupon cumulé à l'échéance
    maturityCumulativeCoupon: z.number(),
});

export const structuredResultSchema = z.discriminatedUnion("product", [
    capitalGuaranteedResultSchema,
    reverseConvertibleResultSchema,
    autocallableResultSchema,
]);

export type StructuredProduct = (typeof STRUCTURED_PRODUCTS)[number];
export type StructuredBrickType = (typeof STRUCTURED_BRICK_TYPES)[number];
export type StructuredInput = z.infer<typeof structuredInputSchema>;
export type CapitalGuaranteedInput = z.infer<typeof capitalGuaranteedInputSchema>;
export type ReverseConvertibleInput = z.infer<typeof reverseConvertibleInputSchema>;
export type AutocallableInput = z.infer<typeof autocallableInputSchema>;
export type StructuredBasketMode = (typeof STRUCTURED_BASKET_MODES)[number];
export type StructuredObservationFrequency = (typeof STRUCTURED_OBSERVATION_FREQUENCIES)[number];
export type StructuredBasket = z.infer<typeof basketSchema>;
export type StructuredBasketUnderlying = z.infer<typeof basketUnderlyingSchema>;
export type StructuredTradeOffRow = z.infer<typeof structuredTradeOffRowSchema>;
export type StructuredLevels = z.infer<typeof structuredLevelsSchema>;
export type StructuredRisk = z.infer<typeof structuredRiskSchema>;
export type StructuredStress = z.infer<typeof structuredStressSchema>;
export type StructuredStressRow = z.infer<typeof structuredStressRowSchema>;
export type StructuredStressId = (typeof STRUCTURED_STRESS_IDS)[number];
export type StructuredPerformanceRow = z.infer<typeof structuredPerformanceRowSchema>;
export type StructuredPerformanceId = (typeof STRUCTURED_PERFORMANCE_IDS)[number];
export type StructuredSensitivity = z.infer<typeof structuredSensitivitySchema>;
export type StructuredBrick = z.infer<typeof structuredBrickSchema>;
export type StructuredPayoffPoint = z.infer<typeof structuredPayoffPointSchema>;
export type AutocallObservation = z.infer<typeof autocallObservationSchema>;
export type StructuredResult = z.infer<typeof structuredResultSchema>;
export type CapitalGuaranteedResult = z.infer<typeof capitalGuaranteedResultSchema>;
export type ReverseConvertibleResult = z.infer<typeof reverseConvertibleResultSchema>;
export type AutocallableResult = z.infer<typeof autocallableResultSchema>;

// Adéquation d'un produit au besoin du client (D32) : étape 1 du parcours, règles pédagogiques, pas un conseil en investissement
export const STRUCTURED_VIEWS = ["BULLISH", "NEUTRAL", "CAUTIOUS"] as const;
export const STRUCTURED_RISK_PROFILES = ["PRUDENT", "BALANCED", "DYNAMIC"] as const;
export const STRUCTURED_NEEDS = ["PROTECTION", "INCOME", "PARTICIPATION"] as const;
export const STRUCTURED_FITS = ["RECOMMENDED", "POSSIBLE", "POOR"] as const;
// Causes d'une adéquation : l'écran en rend une phrase, jamais le backend
export const STRUCTURED_SUITABILITY_REASONS = [
    "CAPITAL_PROTECTED",
    "PARTICIPATION_TO_RISE",
    "NO_COUPON",
    "FIXED_COUPON",
    "REGULAR_COUPON",
    "EARLY_RECALL",
    "NO_EARLY_RECALL",
    "CAPITAL_EXPOSED_FROM_START",
    "CAPITAL_EXPOSED_BELOW_BARRIER",
    "VIEW_CAUTIOUS",
    "VIEW_BULLISH_CAPPED",
    "PROFILE_PRUDENT",
    "PROFILE_DYNAMIC",
    "LOSS_BELOW_BARRIER",
    "SHORT_HORIZON",
] as const;

export const structuredSuitabilityInputSchema = z.object({
    view: z.enum(STRUCTURED_VIEWS),
    riskProfile: z.enum(STRUCTURED_RISK_PROFILES),
    need: z.enum(STRUCTURED_NEEDS),
    // Années entières entre STRUCTURED_MATURITY_BOUNDS.min et .max
    horizonYears: z.number().int().min(STRUCTURED_MATURITY_BOUNDS.min).max(STRUCTURED_MATURITY_BOUNDS.max),
    // Ratio du capital (0.4 = 40 %) : perte maximale que le client tolère
    maxLoss: z.number().min(0).max(1),
});

export const structuredSuitabilitySchema = z.object({
    products: z.array(
        z.object({
            product: z.enum(STRUCTURED_PRODUCTS),
            fit: z.enum(STRUCTURED_FITS),
            reasons: z.array(z.enum(STRUCTURED_SUITABILITY_REASONS)),
        }),
    ),
});

export type StructuredSuitabilityInput = z.infer<typeof structuredSuitabilityInputSchema>;
export type StructuredSuitability = z.infer<typeof structuredSuitabilitySchema>;
export type StructuredFit = (typeof STRUCTURED_FITS)[number];

// Produit enregistré (D22 à D26) : entité de la base `trading`, créée depuis l'étape Résultat
export const STRUCTURED_PRODUCT_STATUSES = ["DRAFT", "ISSUED", "REDEEMED"] as const;

// Longueur du nom choisi par l'utilisateur, en caractères (doublon accepté)
export const STRUCTURED_NAME_LENGTH = { min: 1, max: 80 } as const;

// Événements du contrat suivis après l'émission (D24, D25) : rappel déclenché, barrière touchée, échéance proche
export const STRUCTURED_EVENT_TYPES = ["RECALLED", "BARRIER_TOUCHED", "MATURITY_NEAR"] as const;

export const structuredProductNameSchema = z.string().trim().min(STRUCTURED_NAME_LENGTH.min).max(STRUCTURED_NAME_LENGTH.max);

// Corps de création et de modification d'un brouillon : seuls le nom et les paramètres s'écrivent, le statut suit les transitions
export const structuredProductWriteSchema = z.object({
    name: structuredProductNameSchema,
    input: structuredInputSchema,
    // Demande `POST /api/pricing` terminée de ces mêmes termes : son résultat est rattaché au produit (« Enregistrer » depuis l'étape Résultat). Absent : produit sans résultat
    pricingId: z.string().min(1).optional(),
});

// Renommage, permis à tout statut (D22)
// Interrupteur du suivi automatique (D25)
export const structuredProductTrackingSchema = z.object({ autoTracking: z.boolean() });

export const structuredProductRenameSchema = z.object({ name: structuredProductNameSchema });

// Événement du contrat, détecté en rejouant le produit depuis l'émission (D24)
export const structuredEventSchema = z.object({
    type: z.enum(STRUCTURED_EVENT_TYPES),
    // YYYY-MM-DD : date de l'observation ou de l'échéance concernée
    date: z.iso.date(),
});

// Instantané daté d'une revalorisation (D24) ; au plus 90 conservés par produit (D26)
export const structuredSnapshotSchema = z.object({
    // YYYY-MM-DD : date des cours utilisés
    date: z.iso.date(),
    // Devise du nominal : juste valeur à cette date
    fairValue: z.number(),
    // Ratio du nominal : juste valeur à cette date
    fairValueRatio: z.number(),
    // Devise du nominal : marge à cette date
    margin: z.number(),
    // Risque à cette date, absent d'un instantané sans risque calculé
    risk: structuredRiskSchema.optional(),
    // Barrière de protection touchée à cette date ou avant : repère rouge de la courbe (D26)
    barrierTouched: z.boolean(),
});

// Revalorisation d'un produit émis (D24), portée par une demande `pricing.requested` : seul core-backend la publie, jamais une saisie utilisateur
export const structuredRevaluationRequestSchema = z.object({
    productId: z.string().min(1),
    // Dernier résultat du produit : ses conditions offertes (coupon, dates d'observation) restent celles du contrat
    result: autocallableResultSchema,
});

// Résultat d'une revalorisation, porté par `pricing.completed` : core-backend l'attache au produit s'il est toujours `ISSUED`
export const structuredRevaluationSchema = z.object({
    productId: z.string().min(1),
    snapshot: structuredSnapshotSchema,
    // YYYY-MM-DD : date du rappel déclenché (le produit passe `REDEEMED`) ; null sans rappel
    redeemedOn: z.iso.date().nullable(),
    // YYYY-MM-DD : première date où la barrière de protection a été touchée ; null sinon
    barrierTouchedOn: z.iso.date().nullable(),
});

export const structuredProductSchema = z.object({
    id: z.string(),
    name: structuredProductNameSchema,
    status: z.enum(STRUCTURED_PRODUCT_STATUSES),
    // ISO 8601 UTC : création du produit
    createdAt: z.iso.datetime(),
    // YYYY-MM-DD : date d'émission, fixée par « Émettre » ; null pour un brouillon
    issueDate: z.iso.date().nullable(),
    // Termes du produit, figés à l'émission (D23)
    input: structuredInputSchema,
    // Dernier résultat calculé ; null tant qu'aucun calcul n'est rattaché
    result: structuredResultSchema.nullable(),
    // Suivi automatique quotidien (D25) : faux par défaut, toujours faux hors statut ISSUED
    autoTracking: z.boolean(),
    // Du plus ancien au plus récent
    snapshots: z.array(structuredSnapshotSchema),
    events: z.array(structuredEventSchema),
});

export type StructuredProductStatus = (typeof STRUCTURED_PRODUCT_STATUSES)[number];
export type StructuredEventType = (typeof STRUCTURED_EVENT_TYPES)[number];
export type StructuredProductWrite = z.infer<typeof structuredProductWriteSchema>;
export type StructuredEvent = z.infer<typeof structuredEventSchema>;
export type StructuredRevaluationRequest = z.infer<typeof structuredRevaluationRequestSchema>;
export type StructuredRevaluation = z.infer<typeof structuredRevaluationSchema>;
export type StructuredSnapshot = z.infer<typeof structuredSnapshotSchema>;
export type StructuredProductDto = z.infer<typeof structuredProductSchema>;

// Risques à connaître d'une term sheet (V1-22 D7) : des codes, le web écrit les phrases ; les valeurs chiffrées sont dans `params`
export const STRUCTURED_TERM_SHEET_RISK_CODES = [
    // Sortie avant l'échéance : le prix suit le marché ; params.change = variation du pire stress (ratio)
    "EARLY_EXIT",
    // Émetteur fictif : risque de crédit non modélisé
    "ISSUER_CREDIT",
    // Hausse plafonnée à la participation ; params.participation = ratio
    "CAPPED_PARTICIPATION",
    // Dividendes du sous-jacent non perçus
    "DIVIDENDS_NOT_RECEIVED",
    // Hausse des taux : la valeur baisse avant l'échéance ; params.change = variation du stress de taux (ratio)
    "RATE_RISE",
    // Protection du capital valable à l'échéance seulement ; params.guarantee = ratio du nominal
    "CAPITAL_PROTECTION_AT_MATURITY",
    // Perte en capital sous la barrière ou le strike ; params.level = ratio du niveau initial
    "LOSS_BELOW_BARRIER",
    // Rappel anticipé : le client récupère son capital plus tôt et doit réinvestir
    "EARLY_RECALL",
] as const;

export const termSheetRiskSchema = z.object({
    code: z.enum(STRUCTURED_TERM_SHEET_RISK_CODES),
    params: z.record(z.string(), z.number()),
});

// Term sheet d'un produit enregistré (V1-22 D5) : vue assemblée par core-backend, rien n'est recalculé
export const termSheetSchema = structuredProductSchema.pick({ id: true, name: true, status: true, issueDate: true, input: true }).extend({
    // Dernier résultat du produit ; sa `stress` et sa `performance` sont absentes d'un résultat antérieur (D6)
    result: structuredResultSchema,
    // Scénario de stress à la plus forte baisse de valeur parmi les OK ; null sans stress ou si aucun ne baisse la valeur
    worstStress: z.enum(STRUCTURED_STRESS_IDS).nullable(),
    risks: z.array(termSheetRiskSchema),
});

export type TermSheetRiskCode = (typeof STRUCTURED_TERM_SHEET_RISK_CODES)[number];
export type TermSheetRisk = z.infer<typeof termSheetRiskSchema>;
export type TermSheet = z.infer<typeof termSheetSchema>;
