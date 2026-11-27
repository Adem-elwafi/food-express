# FoodExpress — 80/20 Codebase & Soutenance Survival Guide

> **Goal:** Understand **80% of your entire MEAN Stack project** by focusing on **only 10 files (20% of the repo)** — so you can answer **any question** Mme Souissi Nour El Houda asks tomorrow, even if she says *"Ouvre ton code et montre-moi ça"*.
>
> **How to use this tonight (20 minutes):**
> 1. Read **Section 1** (the 1-minute mental model).
> 2. Open the **10 Golden Files** in VS Code (Section 2) just once so your eyes recognize them.
> 3. Read the **12 Predicted Questions** (Section 3) — focus on the **Idea** first (so you *understand* it), then practice the short **Easy French** answer.

---

## 1. The 1-Minute Big Picture (How Everything Connects)

Every single action in FoodExpress (login, viewing restaurants, placing an order, changing order status) follows the **exact same 6-step highway**:

```text
[1. Angular Page]          e.g. CheckoutComponent clicks "Confirmer la commande"
        │
        ▼
[2. Angular Service]       ApiService sends HTTP POST /api/orders
        │                  + AuthInterceptor automatically attaches "Authorization: Bearer <JWT>"
        ▼
[3. Express Entry]         backend/app.js routes "/api/orders" -> orderRoutes.js
        │
        ▼
[4. Middleware (Security)] protect() checks JWT token -> authorize('restaurateur') checks role
        │
        ▼
[5. Controller (Logic)]    orderController.js validates dishes, calculates 38 DT on server
        │
        ▼
[6. Mongoose Model -> DB]  Order.create(...) saves document into MongoDB ("orders" collection)
```

**Remember this one rule:**
- **Frontend (`frontend/src/app`)** = What the user sees + sends HTTP requests (`Angular 22`, `Signals`, `Tailwind v4`).
- **Backend (`backend/`)** = The brain & security guard (`Node.js` + `Express 4` + `Mongoose 8` + `MongoDB`). **Never trust the browser** — all security checks, role checks, and price calculations happen in the Backend.

---

## 2. The 80/20 Map: Only 10 Files to Know

Your project has ~75 files, but **these 10 files explain 80%+ of the entire project**. You can safely ignore the rest tonight (pages are just UI repeating the same pattern).

### Backend — The 5 Golden Files

| # | File (Press `Ctrl+P` in VS Code) | What it does in 1 sentence | Open it when she asks about... |
| :-: | :--- | :--- | :--- |
| 1 | `backend/app.js` | Main Express setup: enables `cors()`, `express.json()`, mounts all 7 `/api/...` routes, and handles global errors (`404`, `400`, `409`, `500`). | Architecture, routes, CORS, error handling |
| 2 | `backend/models/User.js` | Defines a User (`role`, `isActive`) and **hashes passwords automatically** with `bcryptjs` before saving (`pre('save')`). | MongoDB schemas, password security |
| 3 | `backend/middleware/authMiddleware.js` + `roleMiddleware.js` | Two tiny security gates: `protect` verifies the JWT token & `isActive`; `authorize(...roles)` blocks wrong roles with `403`. | Security, JWT, RBAC (roles) |
| 4 | `backend/controllers/authController.js` | Handles `/register` (forces `role: 'client'`, checks duplicate email) and `/login` (checks password + returns signed JWT valid `7d`). | Login, Register, JWT creation |
| 5 | `backend/controllers/orderController.js` | **The star file of the app:** calculates order total on server (`anti-cheating`), snapshots dish name/price, and enforces the 6-state lifecycle (`ALLOWED_TRANSITIONS`). | Business logic, anti-cheat, order workflow |

### Frontend — The 5 Golden Files

| # | File (Press `Ctrl+P` in VS Code) | What it does in 1 sentence | Open it when she asks about... |
| :-: | :--- | :--- | :--- |
| 6 | `frontend/src/app/app.routes.ts` | Lists all Angular URLs with **lazy loading** (`loadComponent`) and protects dashboards with `authGuard` + `roleGuard`. | Angular routing, lazy loading, route protection |
| 7 | `frontend/src/app/core/interceptors/auth.interceptor.ts` | Automatically injects `Authorization: Bearer <token>` into every HTTP request and logs out on `401`. | How Angular sends JWT to Express |
| 8 | `frontend/src/app/core/services/auth.service.ts` | Manages login/logout state using **Angular Signals** (`_token`, `_user`, `isAuthenticated`) + `localStorage`. | Angular Signals, session persistence |
| 9 | `frontend/src/app/core/services/cart.service.ts` | Manages the shopping cart with **Signals** (`sousTotal`, `total`, `itemCount`), single-restaurant rule, and `localStorage`. | How the Cart / Live Invoice works |
| 10 | `frontend/src/app/core/services/api.service.ts` | Centralizes all HTTP calls (`GET/POST/PUT/PATCH/DELETE`) to `http://localhost:5000/api`. | How Frontend communicates with Backend |

### How to Explore Your Codebase in 5 Minutes (Follow ONE Real Flow)
Don't read files randomly! Trace **your live demo order (`Pizza House — 38 DT`)**:
1. Open `cart.service.ts` (lines 29–84): Client adds `2× Pizza Margherita (14 DT)` + `1× Coca-Cola (5 DT)`. Signals auto-compute `sousTotal = 33 DT`, `fraisLivraison = 5 DT`, `total = 38 DT`.
2. Open `api.service.ts` (lines 132–140): Checkout calls `createOrder(...)` -> sends `POST /api/orders` with **only** dish IDs and quantities (no prices!).
3. Open `auth.interceptor.ts` (lines 6–16): Automatically attaches `Bearer <token>` header.
4. Open `orderRoutes.js` (line 12): `router.post('/', protect, createOrder)` -> runs `protect` first, then `createOrder`.
5. Open `orderController.js` (lines 39–91): Server fetches each `Dish` from MongoDB, checks `dish.disponible`, copies `nom` & `prix` into `snapshotArticles`, computes `total = sousTotal + fraisLivraison` (`38 DT`), and saves `Order` with `statut: 'en_attente'`.

> **Once you can trace those 5 steps, you understand the entire codebase.**

---

## 3. Top 12 Predicted Soutenance Questions (Idea + Easy French + Code)

> **Why these 12?** In an optional ISET MEAN Stack module, teachers don't ask obscure syntax tricks. They ask **practical "prove you understand how your app works"** questions covering: **MEAN architecture, Auth/JWT/Roles, MongoDB models, Business logic, and Angular core concepts.**

---

### A. Architecture & MEAN Stack Choices

#### Q1. *"Pourquoi avez-vous choisi la stack MEAN (et pas PHP/MySQL ou React) ?"*
- **The Idea (Understand it):**
  - **One language everywhere (JavaScript / TypeScript):** Frontend (`Angular`), Backend (`Node/Express`), and Database (`MongoDB` JSON/BSON) all speak JSON/JS. No language switching.
  - **MongoDB** fits a food delivery app naturally because an `Order` embeds an array of `articles` inside one document (no complex SQL joins needed to read an order).
  - **Angular 22** gives a structured framework out of the box (Router, HttpClient, Guards, Interceptors, Signals) — great for a 4-person team.
- **Easy French Answer:**
  > *"Nous avons choisi MEAN / pour utiliser **un seul langage**, JavaScript et TypeScript, / du frontend jusqu'à la base de données. / MongoDB est idéal pour nos commandes en JSON, / et Angular offre une structure claire / avec Router, Guards et Services / pour travailler facilement à quatre."*
- **Show in VS Code:** `backend/package.json` & `frontend/package.json`.

---

#### Q2. *"Comment Angular communique-t-il avec Express / Node.js ?"*
- **The Idea (Understand it):**
  - Angular runs on port `4200`, Express runs on port `5000`. They are completely separate (**decoupled client-server architecture**).
  - Angular uses `HttpClient` inside `ApiService` and `AuthService` to call REST endpoints (`/api/restaurants`, `/api/orders`, etc.) and exchanges **JSON**.
  - Because `4200` and `5000` are different ports (different origins), the backend enables **`cors()`** in `app.js` so the browser allows the requests.
- **Easy French Answer:**
  > *"Angular communique avec Express / via une **API REST en JSON**, / grâce au module `HttpClient` centralisé dans `ApiService`. / Comme le frontend tourne sur le port 4200 / et le backend sur le port 5000, / nous avons activé **CORS** dans `app.js`."*
- **Show in VS Code:** `frontend/src/app/core/services/api.service.ts` (lines 18–22, 43) and `backend/app.js` (lines 14, 22–28).

---

#### Q3. *"Pourquoi avez-vous séparé `app.js` et `server.js` dans le backend ?"*
- **The Idea (Understand it):**
  - `app.js` configures Express (middlewares, routes, error handler) and **exports `app`** without starting the server.
  - `server.js` connects to MongoDB and calls `app.listen(PORT)`.
  - **Why?** So automated tests (`Jest + Supertest`) can import `app.js` directly in memory without opening a real port or clashing with a running server! (Teachers LOVE this answer — it shows clean engineering.)
- **Easy French Answer:**
  > *"`app.js` configure Express et les routes, / tandis que `server.js` connecte MongoDB et lance le port 5000. / Cette séparation permet à **Jest et Supertest** / de tester l'API directement / sans lancer le serveur manuellement."*
- **Show in VS Code:** `backend/app.js` (line 49) and `backend/server.js` (lines 1–17).

---

### B. Security, Authentication & Roles *(HIGHEST PROBABILITY!)*

#### Q4. *"Comment fonctionne l'authentification JWT dans votre application ?"*
- **The Idea (Understand it):**
  1. User logs in (`POST /api/auth/login`). Backend checks email & password.
  2. Backend creates a signed **JWT** containing `{ id, role }` with `jwt.sign(...)` (valid 7 days) and sends it back.
  3. Angular saves the token in `localStorage` (`fx_token`) and a Signal in `AuthService`.
  4. On every next API call, **`authInterceptor`** automatically adds the header `Authorization: Bearer <token>`.
  5. Backend **`protect` middleware** verifies the token with `jwt.verify(...)`, loads the user from MongoDB, and attaches `req.user`.
- **Easy French Answer:**
  > *"Lors de la connexion, / le backend vérifie l'email et le mot de passe, / puis génère un **token JWT** signé. / Angular le sauvegarde et l'**intercepteur** l'ajoute automatiquement / dans le header `Authorization: Bearer`. / Côté serveur, le middleware `protect` vérifie ce token à chaque requête."*
- **Show in VS Code:** `backend/controllers/authController.js` (lines 7–11, 86), `frontend/src/app/core/interceptors/auth.interceptor.ts` (lines 6–16), `backend/middleware/authMiddleware.js` (lines 6–34).

---

#### Q5. *"Comment protégez-vous les mots de passe dans MongoDB ?"*
- **The Idea (Understand it):**
  - We **never** store plain-text passwords!
  - In `User.js`, a Mongoose **`pre('save')` hook** automatically hashes the password using **`bcryptjs`** with a salt (`genSalt(10)`).
  - Also, `password` has `select: false` AND `toJSON` deletes `ret.password`, so the hashed password is **never accidentally sent back** in any API response.
  - During login, we explicitly call `.select('+password')` and compare with `bcrypt.compare(...)`.
- **Easy French Answer:**
  > *"Les mots de passe ne sont jamais stockés en clair. / Avant chaque sauvegarde dans MongoDB, / un hook Mongoose `pre('save')` / hache le mot de passe avec **bcrypt**. / De plus, le champ est masqué avec `select: false` / pour ne jamais être renvoyé dans l'API."*
- **Show in VS Code:** `backend/models/User.js` (lines 29–34, 48–52, 57–66).

---

#### Q6. *"Comment empêchez-vous un simple Client d'accéder à l'espace Admin ou Restaurateur ?"*
- **The Idea (Understand it):**
  - **Double protection (Frontend + Backend — Defense in Depth):**
    1. **Frontend (UX):** `app.routes.ts` uses `authGuard` (must be logged in) and `roleGuard(['admin'])` or `roleGuard(['restaurateur', 'admin'])`. If a Client types `/admin-dashboard` in the URL, Angular redirects them away.
    2. **Backend (Real Security):** Even if someone uses Postman to bypass Angular, Express routes use `protect` + `authorize('admin')`. If the role doesn't match, Express returns **`403 Accès refusé`**.
    3. **Bonus:** At registration (`authController.js` line 47), the backend **hardcodes `role: 'client'`** so nobody can self-register as `admin`. And if an admin disables a user (`isActive: false`), `protect` blocks them immediately with `403`.
- **Easy French Answer:**
  > *"Nous avons une **double protection**. / Côté Angular, `authGuard` et `roleGuard` bloquent les routes du dashboard. / Côté Backend, les middlewares `protect` et `authorize` / vérifient le rôle sur chaque endpoint / et renvoient une erreur **403** si le rôle est insuffisant."*
- **Show in VS Code:** `frontend/src/app/app.routes.ts` (lines 54–55, 81–82), `backend/middleware/roleMiddleware.js` (lines 1–8), `backend/routes/orderRoutes.js` (lines 14–16).

---

### C. Database (MongoDB / Mongoose) & Business Logic

#### Q7. *"Quelles sont vos collections MongoDB et comment sont-elles liées ?"*
- **The Idea (Understand it):**
  - **5 collections:** `User`, `Restaurant`, `Category`, `Dish`, `Order`.
  - MongoDB is NoSQL, so we combine **referencing (`ObjectId` + `ref` + `.populate()`)** and **embedding**:
    - `Restaurant.owner` -> `ref: 'User'`
    - `Dish.restaurant` -> `ref: 'Restaurant'`, `Dish.categorie` -> `ref: 'Category'`
    - `Order.client` -> `ref: 'User'`, `Order.restaurant` -> `ref: 'Restaurant'`
    - `Order.articles` -> **embedded sub-documents** (`plat`, `nom`, `quantite`, `prixUnitaire`).
- **Easy French Answer:**
  > *"Notre base contient **5 collections** : `User`, `Restaurant`, `Category`, `Dish` et `Order`. / Elles sont liées par des références `ObjectId` / que nous chargeons avec `.populate()` de Mongoose. / Par contre, les articles d'une commande / sont **imbriqués** directement dans le document `Order`."*
- **Show in VS Code:** `backend/models/Order.js` (lines 3–27, 40–56) and `backend/models/Dish.js` (lines 29–38).

---

#### Q8. *"Comment évitez-vous qu'un client modifie le prix dans son navigateur (DevTools) ?"*
- **The Idea (Understand it):**
  - This is one of FoodExpress's best features (**Anti-cheat server calculation**):
  - When Angular calls `POST /api/orders`, it **does NOT send prices or total** — it only sends `{ plat: dishId, quantite }`.
  - In `orderController.js`, the server looks up every `Dish` in MongoDB, verifies it belongs to that restaurant and is `disponible: true`, reads the **real `dish.prix` from MongoDB**, and computes `sousTotal`, `fraisLivraison`, and `total` (`38 DT`) **100% on the server**.
  - **Bonus (Snapshot):** We also save `nom` and `prixUnitaire` inside `order.articles` so if the restaurant changes the pizza price next month, old invoices stay historically accurate!
- **Easy French Answer:**
  > *"Le frontend envoie seulement les identifiants des plats et les quantités. / Le serveur relit les vrais prix dans MongoDB / et **calcule le sous-total et le total côté backend**. / Nous enregistrons aussi un **snapshot** du prix et du nom / dans la commande pour garder l'historique exact."*
- **Show in VS Code:** `backend/controllers/orderController.js` (lines 51–88).

---

#### Q9. *"Comment gérez-vous le cycle de vie d'une commande (les 6 statuts) ?"*
- **The Idea (Understand it):**
  - An order follows a strict state machine defined in `ALLOWED_TRANSITIONS` (`orderController.js`, lines 5–12):
    `en_attente` → `acceptee` → `en_preparation` → `en_livraison` → `livree` (and `annulee` is allowed before delivery).
  - You **cannot skip steps** (e.g., `en_attente` cannot jump straight to `livree`), and once an order is **`livree`** or **`annulee`**, its allowed transitions array is empty `[]` — it is **permanently locked** (returns `400`).
  - Also, a restaurateur can **only** update orders belonging to **their own restaurant** (`rest.owner.equals(req.user._id)`).
- **Easy French Answer:**
  > *"Dans `orderController.js`, nous avons défini une table `ALLOWED_TRANSITIONS` / qui impose l'ordre exact des 6 statuts. / Une commande ne peut pas sauter d'étape, / et une fois **livrée** ou **annulée**, / elle est verrouillée et ne peut plus être modifiée."*
- **Show in VS Code:** `backend/controllers/orderController.js` (lines 5–12, 203–231).

---

### D. Angular Frontend & Testing

#### Q10. *"Comment fonctionne le panier (Cart) ? Est-ce qu'il reste sauvegardé si on rafraîchit la page ?"*
- **The Idea (Understand it):**
  - Managed completely in `CartService` using **Angular Signals** (`signal()` for `_items`, `computed()` for `itemCount`, `sousTotal`, and `total`). Whenever you click `+` or `-`, the UI updates instantly with zero manual subscriptions.
  - Every change calls `saveState()` which writes to **`localStorage` (`fx_cart_v1`)**, so refreshing the page keeps the cart intact.
  - **Single-restaurant rule:** If you already have items from *Pizza House* and add a dish from another restaurant, `CartService` automatically resets the cart for the new restaurant (lines 62–65).
- **Easy French Answer:**
  > *"Le panier est géré dans `CartService` avec les **Signals d'Angular** / pour recalculer automatiquement le nombre d'articles et le total. / Il est sauvegardé dans `localStorage`, / donc il reste intact après un rafraîchissement, / et il impose un seul restaurant par commande."*
- **Show in VS Code:** `frontend/src/app/core/services/cart.service.ts` (lines 17–39, 61–65, 134–147).

---

#### Q11. *"Qu'est-ce que le Lazy Loading dans Angular et l'avez-vous utilisé ?"*
- **The Idea (Understand it):**
  - Instead of downloading the JavaScript for every page (Admin, Restaurateur, Client) at once on startup, `app.routes.ts` uses **`loadComponent: () => import(...)`** on every route.
  - That means Angular only loads the Admin Dashboard code **if** an Admin actually opens `/admin-dashboard` -> faster initial page load!
- **Easy French Answer:**
  > *"Oui, toutes nos routes dans `app.routes.ts` / utilisent `loadComponent` en **lazy loading**. / Chaque page est chargée uniquement quand l'utilisateur y accède, / ce qui rend le démarrage de l'application plus rapide."*
- **Show in VS Code:** `frontend/src/app/app.routes.ts` (lines 6–13, 81–90).

---

#### Q12. *"Comment avez-vous testé votre application ?"*
- **The Idea (Understand it):**
  - **Backend (`Jest` + `Supertest`):** 3 test suites (`models.test.js`, `auth_admin.test.js`, `restaurants_orders.test.js`) testing MongoDB validation, JWT auth, role blocking (`403`), anti-cheat total calculation, and order status transitions against an isolated test DB (`foodexpress_test`).
  - **Frontend (`Vitest` / `ng test`):** Unit tests (`.spec.ts`) for `AuthService`, `CartService`, `CheckoutComponent`, `ManageOrdersComponent`, `AdminUsersComponent`, etc.
  - Total: **31 automated tests passing** (`npm test`).
- **Easy French Answer:**
  > *"Nous avons écrit des **tests automatisés** des deux côtés : / **Jest et Supertest** pour l'API backend / (authentification, rôles, calcul du total et statuts), / et **Vitest** pour les services et composants Angular, / avec 31 tests qui passent."*
- **Show in VS Code:** `backend/tests/restaurants_orders.test.js` and `frontend/src/app/core/services/cart.service.spec.ts`.

---

## 4. Tomorrow's "Freeze-Proof" Cheat Sheet

### Fast VS Code Navigation (`Ctrl + P`)
If Mme Souissi asks to see something in the code, press **`Ctrl + P`** and type:
- **Routes / API?** -> `app.js` or `orderRoutes.js`
- **Security / JWT?** -> `authMiddleware.js` or `auth.interceptor.ts`
- **Roles / RBAC?** -> `roleMiddleware.js` or `app.routes.ts`
- **Password hash?** -> `User.js`
- **Prices / Order statuses?** -> `orderController.js`
- **Cart / Signals?** -> `cart.service.ts`

### 3 Safe French Phrases If You Blank Out
1. **Buy 5 seconds while opening the file:**
   > *"Très bonne question, Madame. / Je vais vous montrer directement dans le code."*
2. **If she asks a tiny detail you forgot:**
   > *"Le principe est géré côté backend dans le contrôleur, / mais je peux vérifier la ligne exacte dans VS Code."*
3. **If she asks about a teammate's screen:**
   > *"Sur cette partie, le fonctionnement suit la même architecture : / Angular appelle `ApiService`, / puis Express vérifie le token JWT et met à jour MongoDB."*

> **You've got this!** You don't need to memorize 75 files — just know the **6-step highway**, the **10 golden files**, and the **ideas behind these 12 questions**.
