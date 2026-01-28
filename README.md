# 🤖 Discord Advanced Bot

Ce projet est un bot Discord multifonctionnel, conçu avec **JavaScript** et **Discord.js v14**. Il intègre une gestion de base de données **MongoDB**, un système de support par tickets avec transcripts, une modération complète, un système d'XP et des mini-jeux comme le blackjack.

---

## 🚀 Fonctionnalités Détaillées

### 🛡️ Système de Modération (Admin)
Une suite de commandes robustes pour sécuriser votre serveur :
* **Kick & Ban** : Expulsion et bannissement définitif avec gestion des erreurs de hiérarchie et de permissions.
* **Mute & Unmute** : Gestion du silence via l'attribution d'un rôle dédié configuré dans le `.env`.
* **Lock & Unlock** : Verrouillage et déverrouillage instantané des salons pour stopper les débordements en modifiant les permissions `@everyone`.

### 🎫 Système de Tickets Avancé
Un support utilisateur automatisé, propre et sécurisé :
* **Interaction moderne** : Utilisation exclusive de boutons et de menus de sélection (*Select Menus*).
* **Catégorisation** : Choix de la raison du ticket parmi une liste prédéfinie (Demandes, Problèmes, Support, Autres).
* **Confidentialité** : Création de salons privés avec permissions dynamiques pour l'utilisateur et une liste de rôles Staff.
* **Archivage (Logs)** : Lors de la fermeture, l'historique complet est sauvegardé dans un fichier `.txt` et envoyé dans un salon de logs dédié avant suppression du salon.

### 📈 Système d'XP & Niveaux (Persistence MongoDB)
Système d'engagement communautaire calqué sur les standards du web :
* **XP Aléatoire** : Attribution d'XP à chaque message envoyé.
* **Anti-Spam** : Cooldown intégré de 60 secondes pour éviter les abus de "farm" d'XP.
* **Progression** : Calcul automatique des niveaux et notification de l'utilisateur lors d'un passage de niveau.
* **Visualisation** : Commande `/rank` pour afficher un profil détaillé avec le niveau actuel et l'XP totale.

### 🃏 Jeux & Divertissement
* **Blackjack Interactif** : Une expérience de casino complète avec boutons Hit/Stand, calcul automatique des scores, gestion des As et intelligence artificielle du croupier.

---

## 🛠️ Technologies Utilisées (Stack Technique)

* **Runtime** : [Node.js](https://nodejs.org/) (v18.x ou supérieure)
* **Librairie Bot** : [Discord.js v14](https://discord.js.org/)
* **Base de Données** : [MongoDB Atlas](https://www.mongodb.com/) (NoSQL Cloud)
* **ORM/ODM** : [Mongoose](https://mongoosejs.com/) pour la modélisation des schémas.
* **Gestion des Secrets** : [Dotenv](https://www.npmjs.com/package/dotenv) pour la sécurité des clés.
* **File System (FS)** : Manipulation native Node.js pour la génération des logs de tickets.

---

## 📂 Architecture du Projet

```text
mon-bot-discord/
├── commands/           # Un fichier .js par commande (Slash Commands)
│   ├── ban.js
│   ├── blackjack.js
│   ├── kick.js
│   ├── lock.js
│   ├── unlock.js
│   └── setup-ticket.js
│   └── mute.js
│   └── unmute.js
│   └── rank.js
├── models/             # Schémas de données pour MongoDB
│   └── User.js         # Modèle pour les niveaux et l'XP
├── index.js            # Point d'entrée, gestionnaires d'événements et logique globale
├── deploy-commands.js  # Script pour synchroniser les commandes avec l'API Discord
├── .env                # Fichier de configuration confidentiel (Secrets)
├── package.json        # Dépendances et métadonnées du projet
└── node_modules/       # Dépendances installées via npm
