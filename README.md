# Akwɛ Wema

Application web mobile-first pour noter ses dépenses du quotidien et garder les données sur l'appareil.
« Akwɛ Wema » : le cahier de l'argent, en fongbé.

> Statut : en cours de développement. Voir l'état détaillé dans [AGENTS.md](./AGENTS.md).

## Pourquoi

Noter ses dépenses sur un bout de papier fonctionne, jusqu'à ce qu'on le perde ou qu'il faille
additionner. Akwɛ Wema garde le même geste (une date, des montants, des motifs) et calcule
les totaux.

## Fonctionnalités disponibles dans le navigateur

- Ajouter, modifier et supprimer une dépense (montant en FCFA, motif, date)
- Consulter le total du jour et l'historique mensuel
- Réutiliser les motifs déjà saisis
- Exporter en JSON/CSV et restaurer depuis une sauvegarde JSON
- Annuler une suppression pendant cinq secondes

- Installer l'application sur un appareil compatible et l'utiliser hors ligne après le premier
  chargement.

## Installer sur mobile

Ouvrez l'adresse de production dans Chrome Android et choisissez **Installer l'application** si le
navigateur le propose. Sur iPhone/iPad, ouvrez le menu de partage de Safari puis **Sur l’écran
d’accueil**. L'application doit être ouverte une première fois en ligne pour mettre les fichiers
hors ligne en cache.

Les données sont attachées à l'origine et au profil du navigateur. Pour les déplacer depuis
`localhost` vers le domaine de production, exportez une sauvegarde JSON en local puis restaurez-la
sur le domaine final. L'application demande au navigateur de protéger le stockage; cette protection
n'est pas garantie. Gardez une sauvegarde JSON à part.

## Déployer sur Vercel

Le projet utilise le build Vite `npm run build`, publié depuis `dist`. Le fichier `vercel.json`
configure la CSP, les en-têtes COOP/COEP nécessaires à SQLite WASM et la mise en cache des fichiers.
Importez le dépôt dans Vercel comme application Vite, avec la racine du projet comme répertoire
source. La CI GitHub exécute lint, vérification TypeScript, tests unitaires et un parcours Playwright
hors ligne à chaque push et pull request. Pour le lancer localement, exécutez `npm run test:e2e`;
Playwright construit l'application et lance son serveur de prévisualisation.

## Vie privée

Pas de compte, pas de serveur, pas de traceur. Les données restent dans le navigateur de l'appareil,
sans chiffrement propre à l'application. Effacer les données du navigateur les supprime :
exportez régulièrement.

## Technologies

React, TypeScript, Vite, Tailwind CSS et SQLite (WebAssembly, stockage OPFS).

## Démarrer

Prérequis : Git, Node.js 24 ou une version compatible, et npm.

```bash
npm install
npm run dev
```

Ouvrez l'adresse locale affichée par Vite, généralement `http://localhost:5173`.
Les dépenses sont conservées dans le stockage local du navigateur pour cette origine.

Avant de proposer une modification :

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Pour tester sur un téléphone, il faut une adresse HTTPS ou une redirection de port USB vers
`localhost`. Le stockage ne fonctionne pas via une adresse IP locale en HTTP.

## Organisation du code

```text
src/
  app/          point d'entrée, navigation, thème
  features/     saisie, historique, sauvegarde
  db/           worker SQLite, migrations, dépôts
  shared/       composants et utilitaires
tests/e2e/      parcours de bout en bout
```

Les composants ne parlent jamais à SQLite directement : ils passent par un hook, puis par le dépôt,
qui communique avec le Web Worker.

## Contribuer

1. Lire [AGENTS.md](./AGENTS.md) pour le contexte et l'état du projet.
2. Lire les règles et l'étape en cours dans [PLAN.md](./PLAN.md).
3. Créer une branche, garder des fichiers de 300 lignes au maximum et ajouter les tests.
4. Utiliser des messages [Conventional Commits](https://www.conventionalcommits.org/fr/).
5. Ouvrir une pull request qui décrit le changement et la façon de le vérifier.

## Licence

Aucune licence choisie pour le moment : tous droits réservés.
