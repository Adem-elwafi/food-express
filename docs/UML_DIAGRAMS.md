# Diagrammes UML — Plateforme FoodExpress (MEAN Stack)

## 1. Diagramme de Cas d'Utilisation

```mermaid
flowchart LR
    Client(["Client"])
    Resto(["Restaurateur"])
    Admin(["Administrateur"])

    UC1["S'inscrire / Se connecter (JWT)"]
    UC2["Consulter et filtrer les restaurants"]
    UC3["Consulter les menus et plats"]
    UC4["Gérer le panier (ajouter, +/-, supprimer)"]
    UC5["Passer et suivre une commande"]
    UC6["Gérer son profil & historique"]

    UC7["Consulter tableau de bord & CA"]
    UC8["Gérer catégories et plats (disponibilité)"]
    UC9["Accepter / Refuser / Mettre à jour statut"]

    UC10["Gérer utilisateurs (Activer/Désactiver)"]
    UC11["Gérer & valider/suspendre restaurants"]
    UC12["Gérer catégories générales de cuisine"]
    UC13["Superviser statistiques globales"]

    Client --> UC1
    Client --> UC2
    Client --> UC3
    Client --> UC4
    Client --> UC5
    Client --> UC6

    Resto --> UC1
    Resto --> UC7
    Resto --> UC8
    Resto --> UC9

    Admin --> UC1
    Admin --> UC10
    Admin --> UC11
    Admin --> UC12
    Admin --> UC13
```

---

## 2. Diagramme de Classes (Modèle MongoDB / Mongoose)

```mermaid
classDiagram
    class User {
      +ObjectId _id
      +String nom
      +String prenom
      +String email
      +String telephone
      +String password
      +String role
      +Boolean isActive
      +comparePassword()
    }

    class Restaurant {
      +ObjectId _id
      +String nom
      +String description
      +String adresse
      +String typeCuisine
      +String image
      +Number fraisLivraison
      +String horaires
      +Boolean isOpen
      +Boolean isValidated
      +Boolean isSuspended
    }

    class Category {
      +ObjectId _id
      +String nom
      +String description
      +String type
    }

    class Dish {
      +ObjectId _id
      +String nom
      +String description
      +Number prix
      +String image
      +Boolean disponible
    }

    class Order {
      +ObjectId _id
      +OrderArticle[] articles
      +String adresseLivraison
      +Number sousTotal
      +Number fraisLivraison
      +Number total
      +String modePaiement
      +String statut
      +String remarque
    }

    User "1" --> "0..*" Restaurant : possède (owner)
    User "1" --> "0..*" Order : passe (client)
    Restaurant "1" --> "0..*" Category : contient
    Restaurant "1" --> "0..*" Dish : propose
    Category "1" --> "0..*" Dish : classe
    Restaurant "1" --> "0..*" Order : reçoit
```

---

## 3. Diagramme de Séquence — Scénario Complet de Commande

```mermaid
sequenceDiagram
    actor C as Client (Angular)
    participant API as Express REST API
    participant DB as MongoDB (foodexpress)
    actor R as Restaurateur (Dashboard)

    C->>API: POST /api/auth/login
    API->>DB: Vérifie email, hash bcrypt & isActive
    DB-->>API: Utilisateur valide
    API-->>C: JWT + profil Client

    C->>API: GET /api/restaurants/:id
    API->>DB: Charge restaurant, catégories et plats
    DB-->>API: Menu complet
    API-->>C: Affiche plats (disponibles vs indisponibles)

    Note over C: Ajoute 2x Pizza Margherita (15 DT) + 1x Coca-Cola (3 DT)

    C->>API: POST /api/orders (Bearer JWT)
    API->>DB: Vérifie disponibilité & recalcule total (33 + 5 = 38 DT)
    API->>DB: Enregistre Order (statut: en_attente, prix figés)
    DB-->>API: Commande créée
    API-->>C: 201 Created

    R->>API: GET /api/orders/restaurant (Bearer JWT)
    API-->>R: Liste des commandes reçues
    R->>API: PUT /api/orders/:id/status { statut: "acceptee" }
    API->>DB: Vérifie propriété + transition valide
    R->>API: PUT /api/orders/:id/status { statut: "en_preparation" }
    R->>API: PUT /api/orders/:id/status { statut: "en_livraison" }

    C->>API: GET /api/orders/my-orders
    API-->>C: Statut en direct = "en_livraison"
```
