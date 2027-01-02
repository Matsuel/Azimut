# V3-01 · Cadre légal européen : pages, consentements et transparence

- **Statut** : Planifiée
- **Roadmap** : hors « Roadmap annuelle » — demande du 2026-12-08 (condition d'un lancement public dans l'Union européenne)
- **Période** : à fixer au démarrage
- **Branche / PR** : `feat/v3-01-cadre-legal-europeen`
- **Points** : 44 (MUST 42, SHOULD 2) — prévus
- **Maquettes** : section Figma `794:30566` (proposées, à valider, dessinées le 2026-12-09) : `52 · Légal · centre d'information` (`794:30567`), `52.1 · Nos conditions ont changé` (`794:30716`), `52.2 · Pied de page légal, pages publiques` (`803:34793`), `52.3 · Pied de page dans l'application` (`803:34885`) ; le gabarit d'une page légale existe déjà : `48.3 · Pages légales · CGU` (`763:28802`)
- **Écrans modifiés** : `48.3 · Pages légales` : devient le gabarit commun des documents ; pied de page de toutes les pages publiques et de l'application — dessiné (`52.2`, `52.3`)
- **Dépend de** : V2-02 (CGU et confidentialité, case à l'inscription), V2-10 (conditions de vente, rétractation), V2-08 (transparence de l'IA), V2-07 (information DSP2), V2-09 (assistants autorisés), V3-07 (journal d'audit), V1-28 (audit d'accessibilité, dont la déclaration publie le résultat). Les features livrées après (V3-04, V3-05, V3-06) mettent elles-mêmes à jour textes, export et suppression. **Les textes juridiques eux-mêmes sont rédigés ou validés par un juriste : cette feature livre les pages, les mécanismes et les gabarits, pas le droit.**

## Objectif

Azimut peut être ouvert au public européen sans risque évident : chaque document obligatoire est accessible sans compte, chaque acceptation est enregistrée avec sa version, l'utilisateur sait qui traite ses données, ce que fait l'IA et comment exercer ses droits. Sans ce socle, ni l'abonnement (V2-02), ni les crédits (V2-10), ni la synchronisation bancaire (V2-07) ne devraient ouvrir.

## Comment

Une page publique par document sous `/legal/<document>` (gabarit unique, textes dans `messages/` en FR et EN) ; une table d'acceptations versionnées dans core-backend ; un test qui échoue si l'application pose un traceur non essentiel. Aucune valeur légale n'est codée dans le web : les versions et les dates viennent de l'API.

## Documents prévus

| Page | Contenu | Pourquoi |
| --- | --- | --- |
| Mentions légales | Éditeur (identité, adresse, contact), directeur de la publication, hébergeur | Obligation d'identification d'un service en ligne. |
| Conditions générales d'utilisation | Service, simulation, responsabilité | Cadre contractuel gratuit. |
| Conditions générales de vente | Abonnement, crédits, prix TTC, expiration, rétractation, médiation | Vente à distance à des consommateurs. |
| Politique de confidentialité | Données, finalités, bases légales, durées, droits | RGPD. |
| Sous-traitants et transferts | Paiement, synchronisation bancaire, fournisseur du modèle d'IA, hébergement, pays | RGPD (destinataires et transferts hors UE). |
| Cookies et traceurs | Liste des cookies essentiels, absence de traceur non essentiel | Directive vie privée et communications électroniques. |
| Avertissement sur les risques | « Simulation, pas un conseil en investissement », limites des données passées | Cadre financier et loyauté de l'information. |
| Transparence de l'IA | Ce que fait l'assistant, ce qu'il ne fait pas, contenus générés signalés | Règlement européen sur l'IA (information des utilisateurs). |
| Accessibilité | Déclaration et voie de contact | Exigences d'accessibilité des services en ligne. |
| Médiation de la consommation | Médiateur (nom, adresse, site) ; la plateforme européenne de règlement des litiges a fermé le 20 juillet 2025 ([règlement (UE) 2024/3228](https://eur-lex.europa.eu/eli/reg/2024/3228/oj)), plus de lien à afficher | Obligation pour les ventes aux consommateurs. |
| Mes données | Export, rectification, effacement, contact | Droits RGPD (export et suppression : feature V2-02). |

## Décisions

| # | Décision | Raison | Trace |
| --- | --- | --- | --- |
| D1 | Une page publique par document, URL stable `/legal/<document>`, sans compte | Les documents doivent être lisibles avant l'inscription et avant le paiement. | `US.md` |
| D2 | Textes validés par un juriste avant toute ouverture publique | Je structure, je ne rédige pas le droit ; une erreur coûte plus cher qu'un retard. | `US.md` |
| D3 | Acceptation versionnée : document, version, date ; ré-acceptation si la version change | Preuve du consentement et du contenu accepté. | `US.md` |
| D4 | Aucun traceur non essentiel dans l'application ; la mesure d'audience (V3-02) se fait sans cookie | Pas de bandeau de consentement à gérer, parcours plus simple. | `US.md` |
| D5 | Sous-traitants et pays listés dans un fichier unique, lu par la page | Une seule source à tenir à jour. | `US.md` |
| D6 | Informations de l'éditeur (identité, adresse, contact, médiateur) fournies par le propriétaire du produit | Données que je ne peux pas inventer ; **bloquant** pour les mentions légales. | `US.md` |
| D7 | Accessibilité : l'audit OPQUAST et les corrections sont faits en V1-28 ; cette feature publie la déclaration | Déclaration honnête de l'état, pas une conformité totale promise. | `US.md` |

## Écarts au plan

Révision du 2026-12-22 : plan comparé au code et aux autres features. T-13 retirée : elle couvrait des features livrées après celle-ci (V3-04 à V3-06) et répétait T-11 pour le reste ; T-14 devient un contrôle complet de l'export et de la suppression. T-04 (8 points) découpée : gabarit (T-04) et documents (T-15). T-07 passe en MUST, car US-01 exige déjà la page « Transparence de l'IA » ; le composant « Généré par IA » vient de V2-08. T-10 enregistre l'acceptation des CGV, l'accord avant paiement étant livré par V2-10. Reprise des acceptations déjà stockées (`termsAcceptedAt`) ajoutée. Lien vers la plateforme européenne de litiges retiré (fermée). Total de 48 à 47 points. Seconde révision du même jour, pour le titre RNCP39583 : l'audit et les corrections d'accessibilité partent dans V1-28 ; T-08 ne garde que la déclaration (5 → 2 points, total 44).

À faire confirmer par le juriste (T-01) : la fonction de rétractation en ligne imposée depuis le 19 juin 2026 aux contrats conclus en ligne avec un consommateur (directive (UE) 2023/2673, transposée à l'article L. 221-21 du code de la consommation selon les commentaires lus) et son application à l'abonnement (V2-02) et aux crédits (V2-10) ; l'information des utilisateurs d'une IA (article 50 du règlement européen sur l'IA, applicable depuis le 2 août 2026 selon les commentaires lus).

Cette feature étend la V2-02 (qui livre CGU, confidentialité et case d'acceptation) sans la remplacer.

## Bilan

Clôture seulement.

## Fichiers

- [`US.md`](US.md) — user stories et critères d'acceptation
- [`TASKS.md`](TASKS.md) — tâches, points, dépendances
