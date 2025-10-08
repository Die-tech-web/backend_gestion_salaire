# API Gestion Salaire - Documentation Complète

## 📋 Table des Matières

- [Introduction](#introduction)
- [Prérequis Système](#prérequis-système)
- [Installation](#installation)
- [Configuration](#configuration)
- [Dépendances](#dépendances)
- [Scripts Disponibles](#scripts-disponibles)
- [Lancement de l'Application](#lancement-de-lapplication)
- [Structure du Projet](#structure-du-projet)
- [Architecture de Base de Données](#architecture-de-base-de-données)
- [API Endpoints](#api-endpoints)
- [Guide de Test Postman](#guide-de-test-postman)
- [Exemples de Commandes cURL](#exemples-de-commandes-curl)
- [Dépannage](#dépannage)

---

## 🎯 Introduction

L'**API Gestion Salaire** est une solution complète de gestion des ressources humaines et de la paie développée en **Node.js** avec **TypeScript**. Elle permet aux entreprises de gérer efficacement leurs employés, bulletins de salaire, paiements et pointages.

### ✨ Fonctionnalités Principales

- **👥 Gestion des Employés** : CRUD complet des employés avec informations bancaires
- **💰 Gestion de la Paie** : Création de bulletins de salaire, cycles de paie (Pay Runs)
- **💳 Système de Paiements** : Suivi des paiements avec génération automatique de reçus PDF
- **📊 Pointage** : Système de présence quotidienne des employés
- **🏢 Multi-Entreprises** : Architecture supportant plusieurs entreprises indépendantes
- **🔐 Authentification** : Système JWT avec rôles (Super Admin, Admin, Caissier)
- **📄 Génération PDF** : Bulletins de salaire et reçus automatiques
- **📈 Statistiques** : Tableaux de bord et métriques détaillées

### 🏗️ Architecture Technique

- **Backend** : Node.js + Express.js + TypeScript
- **Base de Données** : PostgreSQL avec Prisma ORM
- **Authentification** : JWT (JSON Web Tokens)
- **Génération PDF** : PDFKit
- **Upload de Fichiers** : Multer
- **Sécurité** : bcrypt pour le hashage des mots de passe

---

## 🔧 Prérequis Système

Avant d'installer l'application, assurez-vous d'avoir les éléments suivants installés :

### Système d'Exploitation
- **Linux** (recommandé : Ubuntu 18.04+)
- **macOS** (10.14+)
- **Windows** (10+ avec WSL recommandé)

### Logiciels Requis

#### Node.js
```bash
# Version recommandée : 18.x ou supérieure
node --version  # Vérifier l'installation
npm --version   # Vérifier npm
```

#### PostgreSQL
```bash
# Installation sur Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# Démarrer le service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Créer un utilisateur (remplacer 'votre_mot_de_passe')
sudo -u postgres psql
CREATE USER postgres WITH PASSWORD 'votre_mot_de_passe';
ALTER USER postgres CREATEDB;
\q
```

#### Git
```bash
git --version  # Vérifier l'installation
```

### Outils de Développement
- **Postman** ou **Insomnia** pour tester l'API
- **VS Code** recommandé comme éditeur
- **Git** pour le contrôle de version

---

## 🚀 Installation

Suivez ces étapes pour installer et configurer l'application :

### 1. Clonage du Repository
```bash
git clone <url-du-repository>
cd api-gestion-salaire
```

### 2. Installation des Dépendances
```bash
npm install
```

### 3. Configuration de la Base de Données
```bash
# Créer les bases de données PostgreSQL
createdb dbGlobal
createdb dbEntreprise
```

### 4. Configuration des Variables d'Environnement
Copiez le fichier `.env` et configurez-le :

```bash
cp .env .env.local  # Si nécessaire
```

Modifiez `.env` avec vos paramètres :
```env
# Base de données globale (gestion des entreprises/admins)
DATABASE_URL_GLOBAL=postgresql://postgres:votre_mot_de_passe@localhost:5432/dbGlobal

# Base de données entreprise (données spécifiques à chaque entreprise)
DATABASE_URL_ENTREPRISE=postgresql://postgres:votre_mot_de_passe@localhost:5432/dbEntreprise

# Secret JWT (générez un secret sécurisé)
JWT_SECRET=votre_secret_jwt_unique_et_securise
```

### 5. Migration des Bases de Données
```bash
# Générer le client Prisma
npm run generate

# Migrer la base globale
npm run migrate-global

# Migrer la base entreprise
npm run migrate-entreprise
```

### 6. Seed de la Base Globale
```bash
npm run seed-global
```

### 7. Lancement de l'Application
```bash
npm run dev
```

L'API sera accessible sur `http://localhost:3000`

---

## ⚙️ Configuration

### Variables d'Environnement

| Variable | Description | Exemple |
|----------|-------------|---------|
| `DATABASE_URL_GLOBAL` | URL de connexion PostgreSQL pour la base globale | `postgresql://user:pass@localhost:5432/dbGlobal` |
| `DATABASE_URL_ENTREPRISE` | URL de connexion PostgreSQL pour les bases entreprises | `postgresql://user:pass@localhost:5432/dbEntreprise` |
| `JWT_SECRET` | Clé secrète pour les tokens JWT | `votre_secret_unique_ici` |

### Configuration TypeScript

Le projet utilise une configuration TypeScript stricte dans `tsconfig.json` :
- **Target** : ES2022
- **Module** : ESNext
- **Strict mode** activé
- **Source maps** générés

### Configuration Prisma

Deux schémas de base de données :
- `prisma/global.prisma` : Utilisateurs, entreprises
- `prisma/entreprise.prisma` : Employés, paie, pointages

---

## 📦 Dépendances

### Dépendances de Production

| Package | Version | Description |
|---------|---------|-------------|
| `@prisma/client` | ^6.16.2 | Client ORM pour Prisma |
| `express` | ^5.1.0 | Framework web Node.js |
| `jsonwebtoken` | ^9.0.2 | Génération et validation de tokens JWT |
| `bcrypt` | ^6.0.0 | Hashage des mots de passe |
| `bcryptjs` | ^3.0.2 | Alternative bcrypt pour compatibilité |
| `cors` | ^2.8.5 | Gestion des CORS |
| `multer` | ^2.0.2 | Upload de fichiers |
| `pdfkit` | ^0.17.2 | Génération de documents PDF |

### Dépendances de Développement

| Package | Version | Description |
|---------|---------|-------------|
| `typescript` | ^5.9.2 | Compilateur TypeScript |
| `tsx` | ^4.20.6 | Exécution TypeScript directe |
| `nodemon` | ^3.1.10 | Redémarrage automatique du serveur |
| `@types/node` | ^24.5.2 | Types TypeScript pour Node.js |
| `@types/express` | ^5.0.3 | Types pour Express.js |
| `@types/jsonwebtoken` | ^9.0.10 | Types pour jsonwebtoken |
| `@types/bcrypt` | ^6.0.0 | Types pour bcrypt |
| `@types/cors` | ^2.8.19 | Types pour CORS |
| `@types/multer` | ^2.0.0 | Types pour multer |
| `@types/pdfkit` | ^0.17.3 | Types pour PDFKit |
| `@types/bcryptjs` | ^2.4.6 | Types pour bcryptjs |
| `ts-node` | ^10.9.2 | Exécution TypeScript avec Node.js |

---

## 📜 Scripts Disponibles

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lance le serveur en mode développement avec nodemon |
| `npm run generate` | Génère le client Prisma |
| `npm run migrate-global` | Migre la base de données globale |
| `npm run migrate-entreprise` | Migre la base de données entreprise |
| `npm run seed-global` | Seed la base globale avec des données initiales |
| `npm run db-push-global` | Pousse le schéma global vers la base |
| `npm run db-push-entreprise` | Pousse le schéma entreprise vers la base |
| `npm test` | Exécute les tests (à configurer) |

---

## ▶️ Lancement de l'Application

### Mode Développement
```bash
npm run dev
```
- Utilise `nodemon` pour le rechargement automatique
- Port par défaut : `3000`
- Logs détaillés activés

### Vérification du Lancement
```bash
# Vérifier que le serveur répond
curl http://localhost:3000/health
```

### Arrêt du Serveur
```bash
# Ctrl+C dans le terminal ou
pkill -f "nodemon"
```

---

## 📁 Structure du Projet

```
api-gestion-salaire/
├── src/
│   ├── index.ts                 # Point d'entrée de l'application
│   ├── module/
│   │   ├── auth/                # Module d'authentification
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.model.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.service.ts
│   │   │   └── index.ts
│   │   ├── companies/           # Gestion des entreprises
│   │   ├── employer/            # Gestion des employés
│   │   ├── bulletin-salaire/    # Bulletins de salaire
│   │   ├── pay-run/             # Cycles de paie
│   │   ├── payment/             # Paiements
│   │   ├── pointage/            # Pointages présence
│   │   ├── super-admin/         # Super administrateur
│   │   ├── settings/            # Paramètres système
│   │   ├── pagination/          # Pagination
│   │   └── index.ts
│   ├── utils/
│   │   └── pdfGenerator.ts      # Génération PDF
│   └── cookies/
│       └── cookies.ts           # Gestion des cookies
├── prisma/
│   ├── global.prisma            # Schéma base globale
│   ├── entreprise.prisma        # Schéma base entreprise
│   ├── seed-global.ts           # Seed base globale
│   └── migrations/              # Migrations Prisma
├── uploads/                     # Fichiers uploadés (logos, etc.)
├── pdfs/                        # PDFs générés (bulletins, reçus)
├── .env                         # Variables d'environnement
├── package.json                 # Dépendances et scripts
├── tsconfig.json                # Configuration TypeScript
└── README.md                    # Cette documentation
```

---

## 🗄️ Architecture de Base de Données

### Base Globale (`dbGlobal`)
- **Utilisateurs** : Super admin, admins d'entreprises, caissiers
- **Entreprises** : Informations générales des entreprises

### Base Entreprise (`dbEntreprise`)
- **Employés** : Informations personnelles et professionnelles
- **Bulletins de Salaire** : Historique des paies
- **Pay Runs** : Cycles de paie
- **Paiements** : Suivi des versements
- **Pointages** : Présence quotidienne

---

## 🔗 API Endpoints

### Authentification

#### POST `/auth/login`
Connexion utilisateur
```json
{
  "email": "admin@company.com",
  "password": "password"
}
```

### Gestion des Entreprises

#### POST `/companies/with-admin`
Créer une entreprise avec son admin
```json
{
  "name": "Entreprise XYZ",
  "logo": "logo.png",
  "adresse": "123 Rue de la Paix",
  "devise": "XOF",
  "periodeType": "MENSUELLE",
  "dbSecretId": "secret123",
  "adminNom": "Dupont",
  "adminPrenom": "Jean",
  "adminTelephone": "0123456789"
}
```

#### POST `/companies/:id/add-caissier`
Ajouter un caissier à une entreprise

### Gestion des Employés

#### POST `/employer/:companyId/employes`
Créer un employé
```json
{
  "nom": "Martin",
  "prenom": "Marie",
  "typeContrat": "CDI",
  "salaireBase": 250000,
  "poste": "Développeur",
  "dateEmbauche": "2024-01-15T00:00:00.000Z",
  "coordonneesBancaires": {
    "iban": "FR123456789"
  }
}
```

#### GET `/employer/:companyId/employes`
Lister les employés

#### PUT `/employer/:companyId/employes/:employeId`
Modifier un employé

#### DELETE `/employer/:companyId/employes/:employeId`
Supprimer un employé

### Bulletins de Salaire

#### POST `/bulletin-salaire/:companyId/bulletins`
Créer un bulletin
```json
{
  "employeId": 1,
  "payRunId": 1,
  "mois": "2024-10",
  "salaireNet": 250000,
  "salaireBase": 250000,
  "primes": 0,
  "deductions": 0
}
```

#### GET `/bulletin-salaire/:companyId/bulletins`
Lister les bulletins

#### GET `/bulletin-salaire/:companyId/bulletins/stats`
Statistiques des bulletins

### Pay Runs (Cycles de Paie)

#### POST `/pay-run/:companyId/pay-runs`
Créer un cycle de paie
```json
{
  "periode": "2024-10-01T00:00:00.000Z",
  "statut": "BROUILLON"
}
```

### Paiements

#### POST `/payment/:companyId/payments`
Créer un paiement
```json
{
  "bulletinId": 1,
  "montant": 125000,
  "modePaiement": "VIREMENT",
  "numeroRecu": "REC001"
}
```

### Pointages

#### POST `/pointage/:companyId/pointages/presence`
Marquer un employé présent
```json
{
  "employeId": 1
}
```

#### GET `/pointage/:companyId/pointages`
Lister les pointages

### Super Admin

#### POST `/super-admin/entreprises`
Créer une entreprise (Super Admin)

#### GET `/super-admin/entreprises`
Lister toutes les entreprises

---

## 🧪 Guide de Test Postman

### Configuration Préliminaire

1. **Importer la Collection** : Importez le fichier `postman_collection.json` si disponible
2. **Variables Globales** :
   - `base_url` : `http://localhost:3000`
   - `token` : À définir après connexion

### Workflow de Test Complet

#### 1. Créer une Entreprise et Admin
```
POST {{base_url}}/companies/with-admin
Content-Type: application/json

{
  "name": "TestCompany",
  "logo": "test.png",
  "adresse": "Test Address",
  "devise": "XOF",
  "periodeType": "MENSUELLE",
  "dbSecretId": "test123",
  "adminNom": "Test",
  "adminPrenom": "Admin",
  "adminTelephone": "123456789"
}
```

**Notez** : `companyId` et `adminPassword` générés

#### 2. Connexion Admin
```
POST {{base_url}}/auth/login
Content-Type: application/json

{
  "email": "admin.test@testcompany.com",
  "password": "{{generated_password}}"
}
```

**Notez** : Le `token` JWT retourné

#### 3. Créer un Employé
```
POST {{base_url}}/employer/{{companyId}}/employes
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "nom": "Dupont",
  "prenom": "Jean",
  "typeContrat": "CDI",
  "salaireBase": 300000,
  "poste": "Développeur",
  "dateEmbauche": "2024-01-01T00:00:00.000Z",
  "coordonneesBancaires": {
    "iban": "FR123456789"
  }
}
```

#### 4. Créer un Pay Run
```
POST {{base_url}}/pay-run/{{companyId}}/pay-runs
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "periode": "2024-10-01T00:00:00.000Z",
  "statut": "BROUILLON"
}
```

#### 5. Créer un Bulletin de Salaire
```
POST {{base_url}}/bulletin-salaire/{{companyId}}/bulletins
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "employeId": 1,
  "payRunId": 1,
  "mois": "2024-10",
  "salaireNet": 300000,
  "salaireBase": 300000,
  "primes": 0,
  "deductions": 0
}
```

#### 6. Créer un Paiement
```
POST {{base_url}}/payment/{{companyId}}/payments
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "bulletinId": 1,
  "montant": 150000,
  "modePaiement": "VIREMENT",
  "numeroRecu": "REC001"
}
```

#### 7. Marquer Présent (Pointage)
```
POST {{base_url}}/pointage/{{companyId}}/pointages/presence
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "employeId": 1
}
```

### Tests de Validation

- ✅ **Authentification** : Token requis pour toutes les routes protégées
- ✅ **Autorisation** : Vérifier les permissions par rôle
- ✅ **Validation** : Champs requis et formats de données
- ✅ **Génération PDF** : Vérifier la création des fichiers
- ✅ **Statistiques** : Calculs corrects des métriques

---

## 💻 Exemples de Commandes cURL

### 1. Connexion
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@test.com", "password": "password"}'
```

### 2. Créer un Employé
```bash
curl -X POST http://localhost:3000/employer/1/employes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "nom": "Dupont",
    "prenom": "Jean",
    "typeContrat": "CDI",
    "salaireBase": 300000,
    "poste": "Développeur",
    "dateEmbauche": "2024-01-01T00:00:00.000Z"
  }'
```

### 3. Lister les Employés
```bash
curl -X GET http://localhost:3000/employer/1/employes \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Créer un Bulletin
```bash
curl -X POST http://localhost:3000/bulletin-salaire/1/bulletins \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "employeId": 1,
    "payRunId": 1,
    "mois": "2024-10",
    "salaireNet": 300000,
    "salaireBase": 300000
  }'
```

---

## 🔧 Dépannage

### Problèmes Courants

#### Erreur de Connexion Base de Données
```
Erreur: P1001: Can't reach database server
```
**Solution** :
- Vérifier que PostgreSQL est démarré : `sudo systemctl status postgresql`
- Vérifier les credentials dans `.env`
- Tester la connexion : `psql -h localhost -U postgres -d dbGlobal`

#### Erreur JWT
```
Erreur: invalid signature
```
**Solution** :
- Vérifier `JWT_SECRET` dans `.env`
- S'assurer que le token n'est pas expiré

#### Erreur de Migration Prisma
```
Erreur: P3009: migrate found failed migrations
```
**Solution** :
```bash
npx prisma migrate reset --force
npm run migrate-global
npm run migrate-entreprise
```

#### Port Déjà Utilisé
```
Erreur: listen EADDRINUSE: address already in use :::3000
```
**Solution** :
```bash
# Trouver le processus
lsof -i :3000
# Tuer le processus
kill -9 <PID>
```

### Logs et Debugging

#### Activer les Logs Détaillés
```bash
DEBUG=* npm run dev
```

#### Vérifier les Migrations
```bash
npx prisma studio
```

### FAQ

**Q: Comment créer plusieurs entreprises ?**
A: Utilisez le compte Super Admin pour créer des entreprises via `/super-admin/entreprises`

**Q: Les PDFs sont-ils générés automatiquement ?**
A: Oui, les bulletins et reçus sont générés automatiquement dans le dossier `pdfs/`

**Q: Comment gérer les rôles utilisateurs ?**
A: Trois rôles : Super Admin (toutes entreprises), Admin (une entreprise), Caissier (paiements)

**Q: La base de données est-elle sécurisée ?**
A: Utilisez des mots de passe forts et configurez PostgreSQL correctement en production

---

## 📞 Support

Pour toute question ou problème :
1. Consultez cette documentation
2. Vérifiez les logs de l'application
3. Ouvrez une issue sur le repository Git

---

*Documentation créée avec expertise pour garantir une installation et utilisation optimales de l'API Gestion Salaire.*
