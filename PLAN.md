# PLAN : Akwɛ Wema, suivi des dépenses

Ce document est la référence du projet : quoi construire, dans quel ordre, et comment le valider.
L'état d'avancement est tenu dans `AGENTS.md`.

## 1. Objectif

Remplacer la feuille de papier sur laquelle on note la date, puis chaque dépense (montant et motif).
PWA mobile first, mono-utilisateur, sans compte ni serveur, utilisable hors ligne.

Critère de réussite : saisir une dépense en moins de 5 secondes, sans réseau.

## 2. Périmètre

### Version 1

| Réf. | Fonctionnalité |
| --- | --- |
| F1 | Ajouter une dépense : montant, motif, date du jour préremplie et modifiable |
| F2 | Vue « Aujourd'hui » : liste et total du jour |
| F3 | Modifier et supprimer une dépense, avec annulation de la suppression |
| F4 | Historique par mois : total du mois, jours repliables avec leur total |
| F5 | Suggestions de motifs déjà utilisés |
| F6 | Export JSON et CSV, restauration depuis JSON, rappel de sauvegarde |
| F7 | Installation sur l'écran d'accueil et fonctionnement hors ligne |
| F8 | Thème clair et sombre suivant le système |

### Hors version 1

Catégories, budget, graphiques, revenus, récurrences, synchronisation, verrouillage par code,
comptes utilisateurs, partage, mobile money, multi-devises.
Ne rien développer de cette liste sans accord explicite.

## 3. Règles métier

- Devise : franc CFA. Montant entier, de 1 à 999 999 999.
- Motif : 1 à 120 caractères après suppression des espaces superflus.
- Date de dépense : `AAAA-MM-JJ` en heure locale. Ne pas la déduire de `toISOString()`, qui est en UTC.
- Date future refusée.
- Suppression logique via `deleted_at`. Les lignes supprimées sont exclues des listes et des totaux.
- Restauration : fusion par `id`, la version au `updated_at` le plus récent l'emporte.
  Aucune donnée locale n'est effacée. Fichier invalide : rien n'est écrit (transaction).
- Export JSON : contient un numéro de version de format et toutes les lignes, supprimées comprises.
- Export CSV : dépenses actives, UTF-8 avec BOM. Préfixer d'une apostrophe tout motif commençant
  par `=`, `+`, `-` ou `@`.
- Rappel de sauvegarde : au-delà de 7 jours sans export et s'il existe des données non exportées.

## 4. Modèle de données

```sql
CREATE TABLE expenses (
  id          TEXT PRIMARY KEY,
  amount      INTEGER NOT NULL CHECK (amount > 0),
  label       TEXT NOT NULL CHECK (length(label) BETWEEN 1 AND 120),
  spent_on    TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  deleted_at  TEXT
);

CREATE INDEX idx_expenses_day ON expenses (spent_on) WHERE deleted_at IS NULL;
```

Migrations numérotées, version suivie par `PRAGMA user_version`. Une migration publiée ne se modifie plus.

## 5. Architecture et pile

- React, TypeScript strict, Vite, Tailwind CSS.
- `@sqlite.org/sqlite-wasm` avec le VFS `opfs-sahpool`, dans un Web Worker dédié.
- `vite-plugin-pwa`, Zod, react-hook-form.
- Vitest, Testing Library, Playwright. ESLint et Prettier. npm.
- Hébergement statique en HTTPS.

Flux unique : composant, puis hook, puis `ExpenseRepository`, puis client Worker, puis SQLite.
Aucun composant n'écrit de SQL ni n'accède au Worker directement.

Ne pas introduire Next.js, serveur, ORM, bibliothèque d'état global ou kit de composants
sans accord explicite.

## 6. Exigences non fonctionnelles

- Mobile first à partir de 360 px de large. Cibles tactiles d'au moins 44 px.
- WCAG 2.2 AA : HTML sémantique, `<dialog>` pour la saisie, focus visible, contraste 4,5:1,
  `prefers-reduced-motion`.
- LCP sous 1,2 s après installation, INP sous 100 ms, CLS sous 0,05.
  La structure de l'écran s'affiche avant l'ouverture de la base.
- CSP stricte avec `wasm-unsafe-eval`, aucune ressource tierce, police embarquée, aucun traceur.
- Requêtes SQL paramétrées. Toute donnée importée est validée par Zod.

## 7. Processus de travail

Pour chaque étape :

1. Lire `AGENTS.md` puis la section de l'étape.
2. Annoncer en quelques lignes les fichiers à créer ou modifier.
3. Implémenter uniquement cette étape, avec ses tests.
4. Lancer `npm run lint`, `npm run typecheck`, `npm test` et `npm run build`.
5. Faire les commits (Conventional Commits, un sujet par commit). Ne pas pousser sans accord.
6. Mettre à jour `AGENTS.md` dans un commit `docs:`.
7. Donner le compte rendu et s'arrêter jusqu'à validation.

Compte rendu attendu : ce qui est fait, résultat réel de chaque commande, ce qui reste à vérifier
à la main, problèmes et écarts au plan.

### Règles de code

- 300 lignes au maximum par fichier.
- Pas de `any`, pas de `@ts-ignore`.
- Noms explicites en anglais dans le code, interface en français.
- Commentaires réservés aux raisons des choix. Aucun emoji dans le code, les commits ou les documents.
- Erreurs traitées et affichées à l'utilisateur. Aucun `catch` vide.
- Toute nouvelle dépendance est justifiée dans le compte rendu.
- Un test qui échoue se corrige dans le code. Ne pas l'affaiblir ni le désactiver.

## 8. Étapes

Cocher une étape seulement après validation de l'utilisateur.

### [ ] Étape 1 : socle

Projet Vite, TypeScript strict, Tailwind, ESLint, Prettier, Vitest, arborescence, scripts npm,
`.gitignore`, dépôt Git. Conserver le `README.md` existant et le mettre à jour.

Validation :
- les quatre commandes de contrôle réussissent ;
- une page vide s'affiche en thème clair et sombre.

Commit : `chore: scaffold project`

### [ ] Étape 2 : preuve technique SQLite

Worker, ouverture de la base dans l'OPFS, messages typés, verrou Web Locks contre un second onglet,
page de diagnostic temporaire (écrire, relire, compter). Exclure le paquet SQLite de
`optimizeDeps` dans la configuration Vite.

L'OPFS exige un contexte sécurisé : tester sur le téléphone via un déploiement de prévisualisation
HTTPS, ou par redirection de port USB vers `localhost`. Une adresse IP locale en HTTP ne suffit pas.

Validation :
- les données survivent au rechargement et au redémarrage du téléphone ;
- un second onglet affiche un message clair ;
- test réalisé par l'utilisateur sur son téléphone.

En cas d'échec : s'arrêter et proposer IndexedDB. Ne pas basculer sans accord.

Commit : `feat(db): add sqlite worker`

### [ ] Étape 3 : données

Migrations, `ExpenseRepository` (ajouter, modifier, supprimer, restaurer, lister par jour et par mois,
totaux, motifs fréquents), schémas Zod, utilitaires de dates et de montants.

Validation :
- tests couvrant les règles de la section 3, dont une saisie juste après minuit ;
- migration rejouable sans erreur sur une base existante.

Commit : `feat(db): add expense repository`

### [ ] Étape 4 : saisie et journée (F1, F2, F3, F8)

Validation :
- ajout en moins de 5 secondes, clavier numérique ouvert sur le montant ;
- total mis à jour immédiatement ;
- suppression annulable pendant 5 secondes ;
- états vide, chargement et erreur présents ;
- parcours utilisable au clavier.

Commit : `feat(expenses): add daily view`

### [ ] Étape 5 : historique et suggestions (F4, F5)

Validation :
- totaux du jour et du mois exacts sur un jeu de données de test ;
- changement de mois et mois sans dépense corrects ;
- suggestions filtrées pendant la frappe.

Commit : `feat(history): add monthly view`

### [ ] Étape 6 : sauvegarde (F6)

Validation :
- export puis restauration sur une base vide : mêmes lignes et mêmes totaux ;
- double import sans doublon ;
- fichier corrompu refusé sans modification de la base.

Commit : `feat(backup): add export and import`

### [ ] Étape 7 : PWA (F7)

Manifeste (nom « Akwɛ Wema »), icônes, précache incluant le fichier `.wasm`, proposition d'installation,
mise à jour confirmée par l'utilisateur, `navigator.storage.persist()`.

Validation :
- installation réussie sur le téléphone ;
- toutes les fonctions marchent en mode avion ;
- une mise à jour conserve les données.

Commit : `feat(pwa): enable offline install`

Ne pas saisir de vraies dépenses avant la validation des étapes 6 et 7.

### [ ] Étape 8 : qualité

CSP, audit d'accessibilité, mesures de performance, tests Playwright, retrait de la page de diagnostic.

Validation :
- parcours ajout, modification, export et restauration testé de bout en bout, y compris hors ligne ;
- aucune erreur d'accessibilité critique ou sérieuse ;
- cibles de la section 6 mesurées et chiffres notés dans le compte rendu.

Commit : `test: cover offline flows`

### [ ] Étape 9 : mise en ligne

Intégration continue, déploiement, en-têtes de sécurité, guide d'installation dans le `README.md`.

Validation :
- la CI bloque un build en échec ;
- l'application en production s'installe et fonctionne hors ligne.

Commit : `ci: deploy to production`

## 9. Terminé quand

- Les neuf étapes sont validées.
- L'application remplace le papier pendant 14 jours et les frictions sont notées.
