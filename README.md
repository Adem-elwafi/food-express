# FoodExpress — Plateforme MEAN Stack de Commande et Livraison de Repas

Application Full Stack complète construite avec **MongoDB, Express.js, Angular 22 (TypeScript) et Node.js**, combinant une landing page interactive à défilement cinématique (**GSAP + Lenis**) et une interface métier inspirée du design system **Foodislice**.

---

## Architecture du Projet

```text
FoodExpress/
├── backend/                     # API REST Node.js + Express + Mongoose + JWT
│   ├── config/database.js
│   ├── models/                  # User, Restaurant, Category, Dish, Order
│   ├── controllers/             # Logique métier & validation serveur (12 règles)
│   ├── middleware/              # JWT (protect + isActive) & RBAC (authorize)
│   ├── routes/                  # Auth, Users, Restaurants, Categories, Dishes, Orders, Admin
│   ├── scripts/process_assets.js
│   ├── tests/                   # Suites Jest + Supertest
│   ├── seed.js                  # Données initiales reproductibles (base foodexpress)
│   └── server.js
├── frontend/                    # Application Angular 22 Standalone + Tailwind CSS v4
│   ├── public/assets/images/    # Assets WebP optimisés (hero cutouts & restaurants)
│   └── src/app/
│       ├── core/                # Models, AuthService, CartService, ApiService, Guards, Interceptor
│       ├── shared/              # Navbar split-clip, Footer, AppShell Foodislice (3 panneaux)
│       ├── pages/               # Landing, Login, Register, Profile, Restaurants, Menu, Cart, Checkout, MyOrders
│       ├── restaurant-dashboard/# Tableau de bord, Plats & Catégories, Commandes reçues
│       └── admin-dashboard/     # Statistiques globales, Utilisateurs, Restaurants, Catégories Cuisine
└── docs/
    ├── FoodExpress.postman_collection.json
    └── UML_DIAGRAMS.md
```

---

## Installation & Lancement

### Lancement rapide (Windows)
Double-cliquez sur `start-foodexpress.bat` à la racine du projet pour vérifier MongoDB, installer les dépendances manquantes et ouvrir l'API (`http://localhost:5050`) ainsi que l'interface Angular (`http://localhost:4200`).

### Prérequis
- **Node.js** `>= 20`
- **MongoDB Server** actif sur `mongodb://127.0.0.1:27017`

### 1. Back-End (Express + MongoDB)
```bash
cd backend
npm install
npm run seed      # Peuple la base MongoDB "foodexpress"
npm start         # Démarre l'API sur http://localhost:5050
```

### 2. Front-End (Angular 22)
```bash
cd frontend
npm install
npx ng serve      # Démarre l'interface sur http://localhost:4200
```

---

## Comptes de Démonstration (Mot de passe : `Password123!`)

| Rôle | Email | Espace |
| :--- | :--- | :--- |
| **Client** | `client@foodexpress.tn` | `/restaurants`, `/my-orders` |
| **Restaurateur** | `restaurateur@foodexpress.tn` | `/restaurant-dashboard` |
| **Administrateur** | `admin@foodexpress.tn` | `/admin-dashboard` |

---

## Tests Automatisés

```bash
# Tests Back-End (Jest + Supertest sur MongoDB)
cd backend && npm test

# Tests Front-End (Vitest Angular 22)
cd frontend && npx ng test --watch=false

# Build de production Angular
cd frontend && npx ng build
```
