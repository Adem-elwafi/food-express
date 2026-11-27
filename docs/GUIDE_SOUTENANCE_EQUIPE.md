# Guide de Soutenance — Présentation Canva « FoodExpress » (10 Slides)

- **Encadrante :** Mme Souissi Nour El Houda (ISET · 2026 / 2027)  
- **Équipe (4 étudiants) :** **Adem Elwafi** · **Molka Bejaoui** · **Farah Brayek** · **Amal Benjamaa**  
- **Présentation Canva Officielle — 10 Slides (`design_id: DAHcIjhx6nQ`) :**  
  - **Lien court Canva :** https://canva.link/3ytrfd41bjkpsgc  
  - **Édition Canva :** https://www.canva.com/d/d7amRCesq0Mh1YL  
  - **Mode Visualisation / Présentation :** https://www.canva.com/d/xmNpkgPysJaiI9w  
- **Identité Visuelle & Motions Canva :** Fond sombre `#181C26` + Orange Corail `#EE5A28` + Vert Émeraude `#10B981`, **zéro mur de texte**, **7 vraies captures d’écran**, transitions **`Match & Move` (`0,5 s`)** et animations **`Sleek` (*On enter*)** sur les 10 slides.
- **Autres supports locaux :**  
  - Fiche de poche 1 page pour Adem (ultra-simple) : [`FICHE_MAIN_ADEM.md`](./FICHE_MAIN_ADEM.md)  
  - Guide oral complet pour Adem : [`MON_COACH_ORAL_FACILE.md`](./MON_COACH_ORAL_FACILE.md)  
  - Lanceur 1-clic Windows : [`../start-foodexpress.bat`](../start-foodexpress.bat)  
  - Captures réelles intégrées dans Canva : [`screenshots/`](./screenshots/) (`01_landing_hero.png` à `07_real_tests.png`)

---

## 1. Conformité 100 % avec les 6 Exigences de Mme Souissi Nour El Houda

| # | Exigence officielle (Annonce Teams) | Slides Canva | Contenu vérifié |
| :---: | :--- | :---: | :--- |
| **1** | **Présentation du projet** *(problématique, solution, valeur ajoutée vs marché)* | **Slide 2** | 3 cartes nettes : Problématique · Solution FoodExpress · Valeur ajoutée (Facture Live 3 colonnes, sécurité 100 % serveur + Snapshot prix, zéro commission opaque, UX rapide Passer l'intro) |
| **2** | **Acteurs & Besoins** *(acteurs, besoins fonctionnels et non fonctionnels p. 12)* | **Slide 3** | 3 Acteurs (Client, Restaurateur, Administrateur RBAC) + 7 Modules fonctionnels + 6 Besoins non fonctionnels (Ergonomie, Responsive 390px, Sécurité JWT/bcrypt, Performance pagination, Maintenabilité, Fiabilité 31 tests) |
| **3** | **Fonctionnalités & Utilité** | **Slides 4–5** | Parcours Client (`MAHcAt5vliI`, `MAHcAu0C0_0`) + Espaces Restaurateur & Admin (`MAHcAi6WWnw`, `MAHcAvXBLB4`) avec l'utilité métier de chaque fonctionnalité |
| **4** | **Choix technologiques & Critères** | **Slides 6–7** | Justification par critères de Angular 22, Node.js/Express.js, MongoDB/Mongoose (5 collections + Snapshot), Tailwind v4/GSAP/Lenis + Sécurité 100 % serveur, cycle 6 états et preuve terminal **31 tests PASS** (`MAHcAh2nPP0`) |
| **5** | **Démonstration sur ordinateur** *(scénario cohérent p. 15)* | **Slide 8** | Storyboard 4 étapes : `start-foodexpress.bat` → Client Démo *Pizza House* (`2 × Margherita + 1 × Coca-Cola = 38 DT`, *Calzone Truffe* bloquée) → Restaurateur (`Acceptée → En préparation → En livraison`) → Suivi Client & KPIs Admin |
| **6** | **Conclusion & Perspectives** *(bilan + améliorations V2)* | **Slides 9–10** | Bilan chiffré + capture mobile `390px` (`MAHcAlaz5Tk`) + Roadmap V2 (Socket.io, Konnect/Stripe, GPS livreur, Avis vérifiés) |

> **Règle collaborative de Mme Souissi :** Les 4 membres prennent tous la parole de manière équilibrée **ET** chacun maîtrise l’ensemble du projet pour répondre aux questions du jury.

---

## 2. Répartition de la Parole & Minuteur (~8 min d’oral + ~4 min de Démo Live)

| Ordre | Intervenant | Slides Canva | Contenu à l’écran | Durée |
| :---: | :--- | :---: | :--- | :---: |
| **1** | **Adem Elwafi** | **1 → 3** | Couverture (`01_landing_hero.png`), **`1.` Présentation du projet**, **`2.` Acteurs & Besoins** | **~2 min 20** |
| **2** | **Molka Bejaoui** | **4 → 5** | **`3.1` Fonctionnalités : Parcours Client** (`03` & `04`) + **`3.2` Restaurateur & Admin** (`05` & `06`) | **~1 min 50** |
| **3** | **Farah Brayek** | **6 → 7** | **`4.1` Choix technologiques & Critères**, **`4.2` Sécurité serveur, 6 états & 31 Tests** (`07_real_tests.png`) | **~1 min 55** |
| **4** | **Amal Benjamaa** | **8 → 10 + Démo** | **`5.` Démonstration Live (p. 15)** + Démo, **`6.1` Conclusion & Bilan** (`02_landing_mobile.png`), **`6.2` Perspectives V2 & Questions** | **~2 min + 4 min Démo** |

---

## 3. Fiche de Parole Slide par Slide (Alignée sur les Notes Présentateur Canva)

### Adem Elwafi — Slides 1 à 3 (~2 min 20)

- **Slide 1 — *FoodExpress — Commander. Suivre. Livrer.* (~35s)**  
  « Bonjour Mme Souissi Nour El Houda. Nous sommes **Adem Elwafi, Molka Bejaoui, Farah Brayek et Amal Benjamaa**, et nous vous présentons **FoodExpress**, notre plateforme Full Stack MEAN de commande et livraison de repas. À droite, voici la vraie page d’accueil de notre application déjà fonctionnelle. »
- **Slide 2 — *1. Présentation du projet* (~50s)**  
  « **Problématique :** les commandes par téléphone ou réseaux sociaux sont dispersées, avec des erreurs de calcul de prix et zéro suivi temps réel. **Solution :** FoodExpress centralise Client, Restaurateur et Administrateur sur une plateforme Full Stack. **Valeur ajoutée vs marché :** une Facture Live en 3 colonnes, une sécurité anti-triche 100 % côté serveur avec Snapshot des prix, zéro commission opaque, et une UX rapide grâce au bouton *Passer l’intro*. »
- **Slide 3 — *2. Acteurs & Besoins* (~55s)**  
  « À gauche, nos **3 acteurs** gérés par RBAC : Client, Restaurateur et Administrateur. Au centre, les **7 modules fonctionnels** du cahier des charges : Auth/RBAC, Catalogue, Menus, Panier, Commandes 6 états, Dashboard Pro et Modération Admin. À droite, les **6 besoins non fonctionnels** (p. 12) : Ergonomie, Responsive 390px, Sécurité JWT/bcrypt, Performance via pagination, Maintenabilité, et Fiabilité prouvée par 31 tests. *Je passe la parole à Molka pour les fonctionnalités.* »

### Molka Bejaoui — Slides 4 à 5 (~1 min 50)

- **Slide 4 — *3.1 Fonctionnalités : Parcours client* (~55s)**  
  « Merci Adem. Côté Client, voici nos vraies captures et l’utilité de chaque fonctionnalité : en haut à droite, le catalogue avec filtres instantanés (ville, cuisine, note) offre un gain de temps immédiat ; en bas à droite chez *Pizza House*, le blocage automatique des plats épuisés comme la **`Calzone Truffe`** évite les commandes annulées ; enfin la **Facture Live 3 colonnes** calcule les **`38 DT`** en direct pour une transparence totale avant validation. »
- **Slide 5 — *3.2 Fonctionnalités : Espaces Restaurateur & Administrateur* (~55s)**  
  « Côté gestion, nos deux vrais dashboards répondent à des besoins métier concrets. En haut à droite, le **Restaurateur** gère ses menus, fait avancer ses commandes sur les **6 états** pour fluidifier la cuisine, et suit son chiffre d’affaires (**`138 DT`**) et ses **Top Plats** pour décider. En bas à droite, l’**Administrateur** supervise les KPIs globaux et modère les restaurants et utilisateurs pour garantir la qualité de la plateforme. *Je passe la parole à Farah pour les choix technologiques.* »

### Farah Brayek — Slides 6 à 7 (~1 min 55)

- **Slide 6 — *4.1 Choix technologiques & critères* (~60s)**  
  « Merci Molka. Chaque choix de notre stack MEAN est guidé par un critère précis : **Angular 22** (Standalone, Signals, `authGuard`/`roleGuard`, TypeScript) pour la **maintenabilité** ; **Node.js & Express.js** (JS unifié, API REST rapide, middlewares JWT/RBAC) pour la **performance** ; **MongoDB & Mongoose** avec nos 5 collections (`User`, `Restaurant`, `Category`, `Dish`, `Order`) et le **Pattern Snapshot** dans `Order.items[]` pour l’**intégrité** financière ; enfin **Tailwind v4, GSAP et Lenis** pour l’**ergonomie** responsive. »
- **Slide 7 — *4.2 Sécurité serveur & preuve par les tests* (~55s)**  
  « Côté sécurité, aucune confiance au navigateur : **100 % du total TTC est recalculé côté serveur depuis MongoDB** avec **12 règles métier anti-triche**. En bas à gauche, le cycle strict des **6 états** avance d’`En attente` à `Livrée` (en vert), et `Annulée` (en rouge) part **uniquement depuis `En attente`**, jamais après livraison. À droite, la vraie capture de notre terminal prouve **31 tests PASS** : **13 tests API** (`Jest`, `Supertest`, `mongodb-memory-server`), **18 tests Angular Vitest** et **0 erreur** au build. *Je passe la parole à Amal pour la démonstration et la conclusion.* »

### Amal Benjamaa — Slides 8 à 10 + Démo Live (~2 min + 4 min Démo)

- **Slide 8 — *5. Démonstration Live (Scénario p. 15)* (~45s + Démo ~4 min)**  
  « Merci Farah. Voici notre démonstration live selon le scénario de la page 15 du cahier des charges en 4 étapes : `01` lancement via `start-foodexpress.bat` et page d’accueil ; `02` Client Démo chez *Pizza House* (`2 × Pizza Margherita + 1 × Coca-Cola = 38 DT`, *Calzone Truffe* bloquée) ; `03` Restaurateur Démo (`Acceptée → En préparation → En livraison`) ; `04` suivi en direct côté Client et mise à jour des KPIs Admin. Passons au navigateur ! »
- **Slide 9 — *6.1 Conclusion & Bilan* (~40s)**  
  « En conclusion, nous livrons une plateforme MEAN complète et fiable : **7 modules complets** et **12 règles métier serveur validées**, **31 tests automatisés PASS** (Backend et Frontend), un affichage **Responsive Desktop & Mobile 390px** illustré par notre vraie capture à droite, et un travail collaboratif maîtrisé de bout en bout par les 4 membres. »
- **Slide 10 — *6.2 Perspectives V2 & Questions* (~35s)**  
  « Pour les prochaines versions (V2), nous prévoyons 4 évolutions majeures : `01` notifications temps réel via **Socket.io** ; `02` paiement en ligne réel (**Konnect / Stripe**) ; `03` suivi **GPS livreur** en direct sur carte ; `04` système d’**avis clients vérifiés**. Merci pour votre attention — place aux questions ! »

---

## 4. Runbook Démonstration Live (~4 min — Cahier des charges p. 15)

1. **Préparation avant d’entrer en salle :**
   - Vérifier MongoDB (`127.0.0.1:27017`), lancer [`start-foodexpress.bat`](../start-foodexpress.bat), puis exécuter `node backend/seed.js` si besoin pour repartir de données propres.
   - Ouvrir Chrome/Edge sur `http://localhost:4200` (et garder un terminal prêt dans `FoodExpress/backend` et `FoodExpress/frontend` pour relancer `npm test` si demandé).
2. **Enchaînement en salle :**
   - **Étape 01 — Landing (`/`) :** Montrer le preloader 2s → cliquer **`Passer l'intro →`** → cliquer **`CONNEXION`**.
   - **Étape 02 — Commande Client (`client@foodexpress.tn` / `Password123!`) :** Cliquer **`Client Démo`**, ouvrir **`Pizza House`**, montrer **`Calzone Truffe (Épuisée)`** bloquée, ajouter **2 × Pizza Margherita** + **1 × Coca-Cola** → vérifier **`38 DT`** dans **Facture / Panier**, valider la commande (`En attente`).
   - **Étape 03 — Traitement Restaurateur (`restaurateur@foodexpress.tn`) :** Cliquer **`Restaurateur Démo`** → **`Traiter les Commandes`** → faire passer la commande à **`Acceptée`** → **`En préparation`** → **`En livraison`**.
   - **Étape 04 — Suivi & Admin (`admin@foodexpress.tn`) :** Revenir côté Client sur **`/my-orders`** (statut `En livraison` visible, annulation bloquée), puis passer sur **`Admin Démo`** sur `/admin-dashboard` pour montrer les KPIs globaux et les 6 statuts mis à jour.

---

## 5. Questions Fréquentes du Jury & Réponses Modèles (Pour Toute l’Équipe)

1. **« Quelle est votre valeur ajoutée par rapport aux applications de livraison existantes ? »**  
   *Réponse :* « Une Facture Live en 3 colonnes sans frais cachés, un calcul 100 % côté serveur avec **Pattern Snapshot** qui garantit l’immutabilité financière, zéro commission opaque, le blocage automatique des plats épuisés, et une UX rapide avec le bouton *Passer l’intro*. »
2. **« Comment `Order` gère-t-il l’historique si un plat change de prix plus tard ? »**  
   *Réponse :* « Nos 5 modèles Mongoose (`User`, `Restaurant`, `Category`, `Dish`, `Order`) sont reliés par `ObjectId`. Dans `Order.items[]`, nous appliquons le **Pattern Snapshot** en copiant `nom` et `prixUnitaire` au moment de l’achat : les anciennes factures restent immuables. »
3. **« Comment empêchez-vous un client de falsifier le total à `1 DT`, de commander un plat épuisé, ou d’annuler une commande livrée ? »**  
   *Réponse :* « Dans `backend/controllers/orderController.js`, le serveur ignore tout prix venant du front, relit `Dish.prix` et `Restaurant.fraisLivraison` dans MongoDB, rejette tout plat `disponible: false` (HTTP `400`), et n’autorise l’annulation client que si `statut === 'en_attente'`. »
4. **« Vos 31 tests (13 Jest + 18 Vitest) modifient-ils la base de données locale ? »**  
   *Réponse :* « Non ! La suite Back-End utilise **`mongodb-memory-server`** en RAM (base isolée créée puis détruite automatiquement). Côté Front-End, `npx ng test --watch=false` exécute 12 fichiers Vitest (18 tests) sans toucher à MongoDB. »
5. **« Comment fonctionnent le panier mono-restaurant et la protection des routes Angular ? »**  
   *Réponse :* « `CartService` utilise les **Signals** Angular 22 avec persistance `localStorage` et bloque le mélange de deux restaurants. Les routes sont protégées par `authGuard`, `roleGuard` et `auth.interceptor.ts` (injection automatique du token JWT). »
