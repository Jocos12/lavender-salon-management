# Lavender Salon Management - Backend

Backend API Spring Boot pour le système de gestion du Salon Lavender.

## Prérequis

- Java 17+
- Maven 3.8+
- MySQL 8 (port 3308)

## Configuration

### Base de données

1. Créer la base de données MySQL :
```sql
CREATE DATABASE lavender_salon;
```

2. Modifier `application.properties` si nécessaire :
- `spring.datasource.url` - URL de connexion MySQL
- `spring.datasource.username` - utilisateur
- `spring.datasource.password` - mot de passe

### Démarrer l'application

```bash
cd backend
mvn spring-boot:run
```

L'API sera disponible sur **http://localhost:1010**

## Endpoints API

### Authentification (public)
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription

### Services (public)
- `GET /api/services` - Liste des services
- `GET /api/services?category=Hair` - Services par catégorie
- `GET /api/services/{id}` - Détail service

### Réservation (public)
- `POST /api/booking` - Créer une réservation
- `GET /api/booking/time-slots?date=2025-12-15&serviceId=1` - Créneaux horaires (vérification en temps réel)
- `GET /api/booking/available-stylists?serviceId=1&date=...&timeSlot=...` - Stylistes disponibles
- `GET /api/booking/stylist/{id}?date=...` - Réservations stylist
- `GET /api/booking/customer/{id}` - Réservations client

### Produits (public)
- `GET /api/products` - Liste des produits

### Commandes (public)
- `POST /api/orders` - Créer une commande
- `GET /api/orders/{id}` - Détail commande

### Témoignages (public)
- `GET /api/testimonials` - Liste des témoignages

### Reviews & Ratings (public GET, auth POST)
- `POST /api/reviews` - Soumettre un avis (authentifié)
- `GET /api/reviews/booking/{id}` - Avis par réservation
- `GET /api/reviews/stylist/{id}` - Avis par stylist

### Paiements (JWT requis, CASHIER/ADMIN/MANAGER)
- `POST /api/cashier/payments/process` - Traiter un paiement (bookingId ou orderId, paymentMethod: CASH/CARD/DEBIT/MOBILE/BANK_TRANSFER/OTHER)
- `GET /api/cashier/payments/invoice/{number}` - Récupérer une facture

### Walk-in (JWT requis, CASHIER/ADMIN/MANAGER)
- `POST /api/cashier/walk-ins` - Enregistrer un walk-in
- `GET /api/cashier/walk-ins?date=...` - Walk-ins par date
- `GET /api/cashier/walk-ins/range?from=...&to=...` - Walk-ins par plage
- `PATCH /api/cashier/walk-ins/{id}/status?status=...` - Mettre à jour le statut

### Commissions Stylist (JWT requis, STYLIST)
- `GET /api/stylist/commissions` - Mes commissions (optionnel: from, to pour filtrer)

### Admin / Manager (JWT requis, ADMIN ou MANAGER)
- `GET /api/admin/bookings` - Toutes les réservations
- `GET /api/users` - Gestion utilisateurs
- `GET /api/reports/**` - Rapports et analytics
- `PUT /api/content/shop` - Mise à jour produits shop
- `POST /api/content/testimonials` - Créer témoignage

### Upload (JWT requis)
- `POST /api/upload?file=...&folder=products` - Upload fichier

## Comptes de démo

| Rôle     | Email              | Mot de passe |
|----------|--------------------|--------------|
| Admin    | admin@gmail.com    | password123  |
| Manager  | manager@gmail.com  | password123  |
| Cashier  | cashier@gmail.com  | password123  |
| Stylist  | stylist@gmail.com  | password123  |
| Customer | customer@gmail.com | password123  |

## Configuration Frontend

Ajouter dans le frontend Next.js (`.env.local`) :

```
NEXT_PUBLIC_API_URL=http://localhost:1010/api
```

Pour que le frontend appelle le backend au lieu des routes API Next.js et des mocks.
