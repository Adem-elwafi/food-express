# Guide de Soutenance — Présentation Canva « FoodExpress » (9 Slides)

- **Encadrante :** Mme Souissi Nour El Houda (ISET · 2026 / 2027)  
- **Équipe (4 étudiants) :** **Adem Elwafi** · **Farah Brayek** · **Molka Bejaoui** · **Amal Benjamaa**  
- **Présentation Canva Finale (`design_id: DAHcAjg4Qs4`) :**  
  - **Édition Canva :** https://www.canva.com/d/0wBWZRQsRQdGojV  
  - **Mode Visualisation / Présentation :** https://www.canva.com/d/XqqSz--ZBPmEZQk  
  - **Lien court :** https://canva.link/25s4u9goh7ij7qp  
- **Animations appliquées dans Canva :** Transition **`Match & Move` (`0,5 s`)** entre les 9 slides + animation **`Sleek` (*On enter*)** sur chaque page.  
- **Autres supports locaux :**  
  - Lanceur 1-clic Windows : [`../start-foodexpress.bat`](../start-foodexpress.bat)  
  - Captures réelles intégrées dans Canva : [`screenshots/`](./screenshots/) (`01_landing_hero.png` à `07_real_tests.png`)  
  - Backup PowerPoint local (version détaillée) : [`FoodExpress_Presentation.pptx`](./FoodExpress_Presentation.pptx)

---

## 1. Pourquoi cette présentation est efficace (même cahier des charges pour toute la classe)

Mme Souissi évalue plusieurs équipes sur le **même cahier des charges**. Les diapositives chargées de texte ressemblent à un support de cours et fatiguent vite l’attention.  
Votre présentation Canva suit une règle stricte de **Keynote Produit** :
1. **Zéro mur de texte à l’écran** (15–25 mots max par slide, chiffres géants, fond sombre éditorial `#181C26` + `#EE5A28` + `#10B981`).
2. **Preuves visuelles authentiques** : 6 vraies captures de l’app en direct + **vraie capture terminal** des **31 tests PASS** (`07_real_tests.png`).
3. **Les explications techniques précises restent à l’oral** (dans les *Notes présentateur* de Canva et ci-dessous) + sur le **cahier UML/code** si le jury demande un zoom technique.

---

## 2. Répartition de la parole & Minuteur (~7 min 30 d’oral + ~4 min de Démo Live)

| Ordre | Intervenant | Slides Canva | Contenu à l’écran | Durée |
| :--- | :--- | :---: | :--- | :---: |
| **1** | **Adem Elwafi** | **1 → 3** | Couverture, *FoodExpress en Chiffres.* (`7 / 12 / 31 / 6`), Architecture MEAN & Modèle Snapshot (`5` collections) | **~2 min 15** |
| **2** | **Farah Brayek** | **4 → 5** | Sécurité anti-triche côté serveur & Cycle de vie 6 états, Preuve des **31 / 31 Tests Automatisés** | **~1 min 45** |
| **3** | **Molka Bejaoui** | **6 → 7** | Design éditorial GSAP/Lenis + Mobile 390px, Cockpit Client 3 colonnes (*Pizza House* `38 DT` & blocage plat épuisé) | **~1 min 45** |
| **4** | **Amal Benjamaa** | **8 → 9 + Démo** | Pilotage Restaurateur & Admin (KPIs + Top Plats + 6 statuts), Scénario Démo Live p. 15 + Conclusion | **~1 min 45 + 4 min Démo** |

---

## 3. Fiche de Parole Slide par Slide (Alignée sur les Notes Canva)

### Adem Elwafi — Slides 1 à 3 (~2 min 15)

- **Slide 1 — *FoodExpress — Commander. Suivre. Livrer.* (~35s)**  
  « Bonjour Madame Souissi, bonjour à tous. Nous sommes **Adem Elwafi, Farah Brayek, Molka Bejaoui et Amal Benjamaa**, et nous vous présentons **FoodExpress**, notre plateforme complète de commande et de livraison de repas développée avec la stack MEAN. »
- **Slide 2 — *FoodExpress en Chiffres.* (~45s)**  
  « Voici notre projet en quatre chiffres clés : **7 modules complets** réalisés en **6 jours**, **12 règles métier strictes** côté serveur, et **31 tests automatisés qui passent à 100 %**. C’est une plateforme complète, testée et prête à l’emploi. »
- **Slide 3 — *Architecture MEAN & Modèle Snapshot* (~55s)**  
  « Techniquement, **Angular 22** dialogue via des services et *Guards* (`authGuard`, `roleGuard`) avec notre API **Node.js / Express.js** sécurisée par **JWT et RBAC** sur **5 collections MongoDB** : `User`, `Restaurant`, `Category`, `Dish` et `Order` (liées par `ownerId`, `restaurantId`, `categoryId` et `clientId`). Un choix clé d’ingénierie : `Order.items[]` stocke un **snapshot immuable** du nom et du prix au moment de l’achat afin que l’historique financier reste juste si un menu change plus tard. *Je laisse maintenant la parole à Farah.* »

### Farah Brayek — Slides 4 à 5 (~1 min 45)

- **Slide 4 — *Sécurité Anti-Triche & 6 États* (~55s)**  
  « Merci Adem. Côté Back-End, aucune confiance n’est accordée au client : **100 % du total TTC est recalculé côté serveur depuis MongoDB** (prix des plats + frais de livraison), avec hachage `bcrypt` et contrôle strict des propriétaires (`ownerId`). À droite, la machine à états verrouille les 6 statuts : le flux avance d’`En attente` vers `Acceptée`, `En préparation`, `En livraison` et `Livrée`, tandis que l’annulation (`Annulée`) ne peut partir que d’`En attente` côté client — jamais après livraison. »
- **Slide 5 — *31 / 31 Tests Automatisés* (~50s)**  
  « Pour le prouver objectivement, voici notre sortie terminal réelle : **13 tests d’intégration API** avec **Jest, Supertest et `mongodb-memory-server`** (qui valide nos règles métier sur une base éphémère en RAM), et **18 tests unitaires Front-End Angular Vitest**, avec **0 erreur** au build de production. *Je passe la main à Molka pour l’expérience utilisateur.* »

### Molka Bejaoui — Slides 6 à 7 (~1 min 45)

- **Slide 6 — *Design Éditorial & Mobile First* (~45s)**  
  « Merci Farah. Le Front-End Angular 22 s’appuie sur des composants *standalone*, des **Signals** réactifs et un intercepteur JWT. La vitrine propose une intro animée (*Preloader* skippable via **`Passer l'intro →`**), des transitions GSAP et un scroll fluide Lenis, entièrement responsive comme le montre la capture mobile à `390px`. »
- **Slide 7 — *Cockpit Client* (~60s)**  
  « Une fois connecté, le client retrouve une interface 3 colonnes inspirée de *Foodislice* : recherche instantanée, filtres par cuisine ou statut ouvert à gauche/haut, et **Facture / Panier en direct** à droite. Chez *Pizza House*, remarquez le plat **`Calzone Truffe (Épuisée)`** automatiquement grisé et bloqué, tandis que `2 × Pizza Margherita + 1 × Coca-Cola + 5 DT livraison` s’additionnent en temps réel à **38 DT**. *Je cède la parole à Amal.* »

### Amal Benjamaa — Slides 8 à 9 + Démo (~1 min 45 + 4 min Démo)

- **Slide 8 — *Pilotage Restaurateur & Admin* (~55s)**  
  « Merci Molka. Côté gestion, le **Restaurateur** pilote ses KPIs en temps réel (`Total Commandes`, `En attente`, `CA 138 DT`), le classement des **Plats les plus commandés** et ses menus. L’**Administrateur** supervise les compteurs globaux de la plateforme, la répartition exacte sur les 6 statuts et l’approbation des restaurants et utilisateurs. »
- **Slide 9 — *Place à la Démo Live !* (~50s)**  
  « Voici maintenant notre démonstration en direct selon le scénario de la page 15 du cahier des charges : lancement en 1 clic via `start-foodexpress.bat`, commande *Pizza House* à `38 DT` côté Client, avancement des statuts côté Restaurateur, et vérification immédiate côté Client et Admin. Passons au navigateur ! »

---

## 4. Runbook Démonstration Live (~4 min — Page 15 du Cahier des charges)

1. **Préparation avant d’entrer en salle :**
   - Vérifier MongoDB (`127.0.0.1:27017`), lancer [`start-foodexpress.bat`](../start-foodexpress.bat), puis exécuter `node backend/seed.js` si besoin pour repartir de données propres.
   - Ouvrir Chrome/Edge sur `http://localhost:4200` (et garder PowerShell prêt pour lancer `npm test` si Mme Souissi demande à voir les tests en direct).
2. **Enchaînement en salle :**
   - **Étape 01 — Landing (`/`) :** Montrer le preloader 2s → cliquer **`Passer l'intro →`** → cliquer **`CONNEXION`**.
   - **Étape 02 — Commande Client (`client@foodexpress.tn` / `Password123!`) :** Cliquer sur le bouton démo **`Client Démo`**, ouvrir **`Pizza House`**, montrer **`Calzone Truffe (Épuisée)`** bloquée, ajouter **2 × Pizza Margherita** + **1 × Coca-Cola** → vérifier **`38 DT`** dans **Facture / Panier**, valider la commande (`En attente`).
   - **Étape 03 — Traitement Restaurateur (`restaurateur@foodexpress.tn`) :** Cliquer **`Restaurateur Démo`** → **`Traiter les Commandes`** → faire passer la commande à **`Acceptée`** → **`En préparation`** → **`En livraison`**.
   - **Étape 04 — Suivi & Admin (`admin@foodexpress.tn`) :** Revenir côté Client sur **`/my-orders`** (statut `En livraison` visible, annulation bloquée), puis passer sur **`Admin Démo`** (`admin@foodexpress.tn`) sur `/admin-dashboard` pour montrer les KPIs globaux et les 6 statuts mis à jour.

---

## 5. Les 5 Questions Pièges de Mme Souissi (Issus de son Audit) & Réponses Modèles

1. **Adem Elwafi — « Où sont vos diagrammes UML et comment `Order` gère-t-il l’historique si un plat change de prix ou si un restaurant change ? »**  
   *Réponse :* « Nos schémas UML (Cas d’utilisation, Classes, Séquence) sont dans notre annexe/dossier de conception et correspondent 1-pour-1 à nos 5 modèles Mongoose (`User`, `Restaurant`, `Category`, `Dish`, `Order`) reliés par `ObjectId`. Dans `Order.items[]`, nous dupliquons intentionnellement `nom` et `prixUnitaire` (**Pattern Snapshot**), ce qui garantit que les anciennes factures ne changent jamais si le restaurateur modifie son menu ensuite. »

2. **Farah Brayek — « Comment prouvez-vous qu’un client ne peut pas annuler une commande déjà livrée, falsifier `totalTTC` à `1 DT`, ou commander la `Calzone Truffe` épuisée ? »**  
   *Réponse :* « Dans `backend/controllers/orderController.js`, le serveur ignore tout prix envoyé dans le body JSON, relit `Dish.prix` et `Restaurant.fraisLivraison` en base, rejette tout plat `disponible: false` en HTTP `400`, et vérifie que l’annulation client n’est possible que lorsque `order.statut === 'en_attente'`. Nos tests Supertest dans `backend/tests/restaurants_orders.test.js` le vérifient automatiquement. »

3. **Farah Brayek — « Vos 31 tests (13 Jest + 18 Vitest) passent-ils vraiment sans toucher la base locale ? »**  
   *Réponse :* « Oui ! Notre suite Back-End utilise **`mongodb-memory-server`** (`backend/jest.setup.js`) : à chaque `npm test`, Jest démarre une instance MongoDB isolée en RAM, teste les 3 suites (13 tests) et détruit la base mémoire. Côté Front-End, `npx ng test --watch=false` exécute 12 fichiers Vitest (18 tests). Nous pouvons les relancer en 10 secondes dans le terminal si vous le souhaitez. » *(Note : gardez un terminal prêt dans `FoodExpress/backend` et `FoodExpress/frontend` !)*

4. **Molka Bejaoui — « Un preloader au démarrage ne ralentit-il pas un client pressé ? Et comment Angular gère-t-il le panier multi-restaurants à `38 DT` ? »**  
   *Réponse :* « Le preloader affiche dès la première frame un bouton **`Passer l'intro →`** qui libère la page instantanément. Pour le panier, `CartService` (`frontend/src/app/core/services/cart.service.ts`) repose sur les **Signals** Angular 22 avec persistance `localStorage`, et applique la règle mono-restaurant (rejet/alerte si le client tente de mélanger deux enseignes), complétée par la validation serveur et les guards `authGuard`/`roleGuard` + `auth.interceptor.ts`. »

5. **Amal Benjamaa — « Vos KPIs Restaurateur/Admin (chiffre d’affaires, Top Plats, 6 statuts) sont-ils calculés en base ou en mémoire ? Et comment lancez-vous hors `.bat` ? »**  
   *Réponse :* « Les statistiques utilisent des requêtes/agrégations côté serveur dans `orderController.js` et `adminController.js` (et le front ne reçoit que les KPIs calculés). Hors du lanceur `start-foodexpress.bat`, l’application reste 100 % standard : `.env` (`PORT=5050`, `MONGO_URI`), `npm start` pour Express et `ng serve` / `ng build` pour Angular, avec documentation complète dans `README.md`. »
