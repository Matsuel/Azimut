// Échéances du smile (19, D4) : les plus proches à au moins ce nombre de jours (une échéance de quelques jours n'a pas de smile exploitable)
export const SMILE_MIN_DAYS = 14;

// Volatilité historique de la chaîne : 30 jours de bourse, soit 31 clôtures ; fenêtre de lecture en jours calendaires (week-ends et fériés compris)
export const HISTORICAL_VOLATILITY_DAYS = 30;
export const HISTORICAL_VOLATILITY_LOOKBACK_DAYS = 60;

// Pricing Monte Carlo (20) : graine fixe, jamais saisie (D4) ; le résultat la publie pour rejouer le calcul
export const MONTE_CARLO_SEED = 42;

// Trajectoires d'illustration publiées avec le résultat (les premières du tirage)
export const MONTE_CARLO_SAMPLE_PATHS = 20;

// Points de la courbe de convergence : parts du nombre de trajectoires (1 %, 5 %, 10 %, 50 %, 100 %)
export const MONTE_CARLO_CONVERGENCE_FRACTIONS = [0.01, 0.05, 0.1, 0.5, 1] as const;

// Validation contre Black-Scholes (D3) : écart toléré en erreurs standard ; prix nul (erreur standard nulle) : écart toléré en devise du sous-jacent
export const MONTE_CARLO_VALIDATION_STD_ERRORS = 3;
export const MONTE_CARLO_ZERO_ERROR_TOLERANCE = 1e-6;

// Produits structurés (21) : marge de structuration conservée par l'émetteur sur un capital garanti, en ratio du nominal (4 % : ordre de grandeur de la rémunération d'un émetteur sur une note à capital garanti, hypothèse de pédagogie) ; le budget d'option est ce qui reste du nominal après le zéro-coupon et cette marge (D2)
export const STRUCTURING_MARGIN = 0.04;

// Marges (ratio du nominal) du tableau « compromis marge · coupon » (D33) ; la marge cible s'y ajoute
export const STRUCTURED_TRADE_OFF_MARGINS = [0.01, 0.02, 0.03, 0.04, 0.09] as const;

// Produits structurés simulés (autocallable, option sur panier) : trajectoires simulées ; 100 000 trajectoires × 10 ans d'observations annuelles reste sous la seconde
export const AUTOCALL_PATHS = 100_000;

// Revalorisation (D24) : jours calendaires lus avant la date de valeur, pour trouver la clôture de départ quand elle tombe un jour sans cotation (week-end, longs congés boursiers d'Asie)
export const VALUE_DATE_LOOKBACK_DAYS = 15;

// Grille du payoff à l'échéance : variation du sous-jacent de −50 % à +60 %, par pas de 5 points
export const STRUCTURED_PAYOFF_GRID = { from: -0.5, to: 0.6, step: 0.05 } as const;

// Stress de produit (22, D1) : un choc à la fois, conditions offertes fixes. Marché : ratio appliqué à chaque sous-jacent ; volatilité : points de volatilité en ratio (0,1 = +10 points) ; taux : points de taux en ratio (0,01 = +1 point) ; temps : années écoulées
export const STRUCTURED_STRESS = { market: -0.3, volatility: 0.1, rate: 0.01, years: 1 } as const;

// Scénarios de performance à l'échéance (22, D4) : variation finale de chaque sous-jacent, en ratio du niveau initial
export const STRUCTURED_PERFORMANCE_CHANGES = { UNFAVORABLE: -0.2, NEUTRAL: 0.1, FAVORABLE: 0.4 } as const;
