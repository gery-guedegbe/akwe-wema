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

- Fait : socle, stockage SQLite local, parcours de dépenses, historique, sauvegarde JSON/CSV,
  configuration PWA et protections de déploiement Vercel.
- En cours : validation sur téléphone et connexion au compte Vercel avant le déploiement public.
- Code : manifest et icônes PWA, précache SQLite WASM, confirmation des mises à jour, demande de
  persistance du stockage, en-têtes Vercel, CI GitHub et test Playwright hors ligne.
- Outils vérifiés : Node.js 24.15.0, npm 12.2.0, Git 2.54.0.
- Dépendances d'outillage ajoutées : `vite-plugin-pwa` 2.0.0 et `@playwright/test` 1.66.1.
- Dépendance choisie : TypeScript 6.0.3, compatible avec typescript-eslint 8.77.0.
- Dépendance SQLite : `@sqlite.org/sqlite-wasm` 3.55.0-build1.
- Dépendance de validation : Zod 4.6.7.
- Vérification : lint, typecheck, 19 tests Vitest, build et scénario Playwright hors ligne réussis.
- Test manuel navigateur : saisie SQLite après passage hors ligne sur le build de production.
- Limite restante : installation physique sur Android/iOS non vérifiée. Le compte Vercel n'est pas
  connecté et aucun remote Git n'est configuré; aucun déploiement ni push distant n'a été effectué.

## Ce qui reste

| Étape                        | Statut    |
| ---------------------------- | --------- |
| 1. Socle                     | Validée   |
| 2. Preuve technique SQLite   | À valider |
| 3. Données                   | À valider |
| 4. Saisie et journée         | À valider |
| 5. Historique et suggestions | À valider |
| 6. Sauvegarde                | À valider |
| 7. PWA                       | En cours  |
| 8. Qualité                   | En cours  |
| 9. Mise en ligne             | En cours  |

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

- Se connecter à Vercel dans Chrome pour créer le projet et obtenir l'URL de prévisualisation.
- Tester l'installation et le mode avion sur un téléphone avant de déclarer l'étape PWA validée.

## Mettre à jour ce fichier

À la fin de chaque étape : état actuel, statuts, fichiers créés, commandes, décisions, pièges découverts.
Remplacer les informations périmées au lieu d'empiler un journal. Rester sous 200 lignes.
