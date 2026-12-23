# Akwɛ Wema

Application web mobile pour noter ses dépenses du quotidien, sans papier et sans réseau.
« Akwɛ Wema » : le cahier de l'argent, en fongbé.

> Statut : en cours de développement. Voir l'état détaillé dans [AGENTS.md](./AGENTS.md).

## Pourquoi

Noter ses dépenses sur un bout de papier fonctionne, jusqu'à ce qu'on le perde ou qu'il faille
additionner. Akwɛ Wema garde le même geste (une date, des montants, des motifs) et calcule
les totaux.

## Fonctionnalités visées pour la version 1

- Ajouter, modifier et supprimer une dépense (montant en FCFA, motif, date)
- Voir le total du jour et du mois
- Parcourir l'historique
- Réutiliser les motifs fréquents
- Exporter (JSON, CSV) et restaurer ses données
- Installer l'application et l'utiliser hors ligne

## Vie privée

Pas de compte, pas de serveur, pas de traceur. Les données restent dans le navigateur de l'appareil,
sans chiffrement propre à l'application. Effacer les données du navigateur les supprime :
exportez régulièrement.

## Technologies

React, TypeScript, Vite, Tailwind CSS, SQLite (WebAssembly, stockage OPFS), PWA.

## Démarrer

Prérequis : Git, Node.js 24 ou une version compatible, et npm.

```bash
npm install
npm run dev
```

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
