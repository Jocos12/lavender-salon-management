# Connexion Frontend → Backend Lavender

## 1. Variables d'environnement

Créez un fichier `.env.local` à la racine du projet frontend :

```env
NEXT_PUBLIC_API_URL=http://localhost:1010/api
```

## 2. Démarrer le backend

```bash
cd backend
mvn spring-boot:run
```

## 3. Créer la base de données MySQL

```sql
CREATE DATABASE lavender_salon;
```

## 4. Fichiers à modifier pour utiliser le backend

### lib/auth.ts

Remplacer la fonction `login` mock par un appel API :

```typescript
export const login = async (email: string, password: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:1010/api'}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) return { success: false, error: data.error || 'Login failed' };
  
  setToken(data.token);
  return { success: true, token: data.token, role: data.role };
};
```

### lib/api/booking.ts

Modifier `getAvailableTimeSlots` et `getAvailableStylists` pour appeler le backend :

- `GET /api/booking/time-slots?date=YYYY-MM-DD&serviceId=1`
- `GET /api/booking/available-stylists?serviceId=1&date=...&timeSlot=...`
- `POST /api/booking` pour `createBooking`

### lib/api/content.ts

L'URL de base est déjà paramétrable : `process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'`  
→ Mettre `http://localhost:1010/api` dans `.env.local`.

### app/api/orders/route.ts et checkout

Le checkout appelle `/api/orders` (route Next.js). Pour utiliser le backend :

- Modifier `components/checkout/CheckoutForm.tsx` pour appeler `http://localhost:1010/api/orders` directement.
- Ou créer un proxy dans `next.config.js` vers le backend.

### lib/data/services.ts et stylists

Remplacer les mocks par des appels à :
- `GET /api/services`
- `GET /api/users/stylists` (pour les stylistes)

## 5. Format des réponses backend

- **Login** : `{ token, role, userId, email, firstName, lastName, phone }`
- **Stylists** : `[{ id, name, email, phone, photo, rating, totalClients, totalReviews, specialties[] }]`
- **Services** : `[{ id, name, description, price, duration, image, category }]`
- **Bookings** : `{ id, service, stylist, date, timeSlot, status, customerName, ... }`
