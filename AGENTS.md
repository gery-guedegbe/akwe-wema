# AGENTS.md

Point d'entrée pour tout agent qui travaille sur ce dépôt. À lire en entier avant d'agir.

## Le projet en bref

Nom affiché : Akwɛ Wema (« le cahier de l'argent »). Nom technique (dossier, paquet npm, dépôt,
domaine) : `akwe-wema`, sans le caractère ɛ.

PWA mobile first de suivi des dépenses quotidiennes, pour un seul utilisateur.
Elle remplace une feuille de papier : la date, puis le montant et le motif de chaque dépense.
Hors ligne, sans compte ni serveur, base SQLite dans le navigateur. Devise : franc CFA.

## Documents

| Fichier     | Contenu                                     | Quand le lire                                            |
| ----------- | ------------------------------------------- | -------------------------------------------------------- |
| `AGENTS.md` | Contexte, état, invariants                  | Toujours                                                 |
| `PLAN.md`   | Fonctionnalités, règles, étapes, validation | La section de l'étape en cours, plus les sections 3 et 7 |
| `README.md` | Installation et lancement                   | Pour exécuter le projet                                  |

## Pile

React, TypeScript strict, Vite, Tailwind CSS, SQLite WASM (`opfs-sahpool`) dans un Web Worker,
vite-plugin-pwa, Zod, react-hook-form, Vitest, Testing Library, Playwright, npm.

## Commandes

Disponibles à partir de l'étape 1. Corriger cette liste si les scripts diffèrent.

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run format
```

## Fichiers clés

Arborescence cible. Marquer chaque élément comme créé au fil des étapes.

| Chemin                   | Rôle                              | Créé |
| ------------------------ | --------------------------------- | ---- |
| `src/app/`               | Point d'entrée, navigation, thème | Oui  |
| `src/features/expenses/` | Saisie et vue du jour             | Oui  |
| `src/features/history/`  | Historique mensuel                | Oui  |
| `src/features/backup/`   | Export et restauration            | Oui  |
| `src/db/worker.ts`       | Seul code qui parle à SQLite      | Oui  |
| `src/db/client.ts`       | Messages typés vers le Worker     | Oui  |
| `src/db/migrations/`     | Schéma versionné                  | Oui  |
| `src/db/repositories/`   | Accès aux dépenses                | Oui  |
| `src/shared/ui/`         | Composants réutilisables          | Non  |
| `src/shared/lib/`        | Dates et montants                 | Oui  |
| `tests/e2e/`             | Parcours de bout en bout          | Non  |

## Invariants

- Flux : composant, hook, dépôt, client Worker, SQLite. Pas de raccourci.
- Montants entiers en FCFA, jamais de nombres à virgule.
- `spent_on` est une date locale `AAAA-MM-JJ`, jamais dérivée de `toISOString()`.
- Suppression logique uniquement.
- Aucune migration publiée n'est modifiée.
- Aucune donnée ne quitte l'appareil, aucune ressource tierce.
- 300 lignes au maximum par fichier, pas d'emojis, pas de `any`.

## Pièges connus

- L'OPFS n'existe qu'en contexte sécurisé (HTTPS ou `localhost`).
- `opfs-sahpool` n'accepte qu'une connexion : gérer le second onglet.
- Le fichier `.wasm` doit figurer dans le précache, sinon le mode hors ligne échoue.
- La CSP doit autoriser `wasm-unsafe-eval`.
- Sur iOS, l'application installée et Safari ont des stockages distincts.

## État actuel

Dernière mise à jour : 2026-12-26.

- Fait : socle, stockage SQLite local et parcours principal de suivi des dépenses.
- En cours : essai de l'application dans le navigateur.
- Code : saisie, vue du jour, historique mensuel, suggestions, annulation et sauvegarde JSON/CSV.
- Outils vérifiés : Node.js 24.15.0, npm 12.2.0, Git 2.54.0.
- Dépendance choisie : TypeScript 6.0.3, compatible avec typescript-eslint 8.77.0.
- Dépendance SQLite : `@sqlite.org/sqlite-wasm` 3.55.0-build1.
- Dépendance de validation : Zod 4.6.7.
- Tests du navigateur réalisés sur Chrome local; données de test isolées sur une origine de développement.

## Ce qui reste

| Étape                        | Statut    |
| ---------------------------- | --------- |
| 1. Socle                     | Validée   |
| 2. Preuve technique SQLite   | À valider |
| 3. Données                   | À valider |
| 4. Saisie et journée         | À valider |
| 5. Historique et suggestions | À valider |
| 6. Sauvegarde                | À valider |
| 7. PWA                       | À faire   |
| 8. Qualité                   | À faire   |
| 9. Mise en ligne             | À faire   |

Statuts : À faire, En cours, À valider, Validée (après accord de l'utilisateur seulement).

## Décisions

| Date       | Décision                                  | Raison                         |
| ---------- | ----------------------------------------- | ------------------------------ |
| 2026-12-23 | SQLite dans le navigateur                 | Autonomie et hors ligne        |
| 2026-12-23 | Vite plutôt que Next.js                   | Aucun serveur                  |
| 2026-12-23 | Pas de catégories en version 1            | Saisie la plus courte possible |
| 2026-12-23 | Cible : Android avec Chrome               | Téléphone de l'utilisateur     |
| 2026-12-23 | Nom : Akwɛ Wema, `akwe-wema` en technique | Choix de l'utilisateur         |

## Questions ouvertes

- Installation PWA et hébergeur HTTPS reportés; priorité actuelle : application locale testable dans le navigateur.

## Mettre à jour ce fichier

À la fin de chaque étape : état actuel, statuts, fichiers créés, commandes, décisions, pièges découverts.
Remplacer les informations périmées au lieu d'empiler un journal. Rester sous 200 lignes.
