# Фудбалска Школа 28. Јун

Jedan Next.js projekat (React frontend + Node.js API rute) spreman za Vercel.

## Pokretanje

```bash
npm install
npm run dev
```

Aplikacija radi na [http://localhost:3000](http://localhost:3000).

Kopiraj `.env.example` u `.env.local` i podesi:

- `MONGODB_URI` — MongoDB Atlas ili lokalna baza
- `JWT_SECRET` — dugačak tajni ključ
- `JWT_EXPIRES_IN` — npr. `24h`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — za upload slika (Cloudinary → Settings → API Keys)

## Aplikacija za telefon (PWA) i obaveštenja

Admin (`/dashboard`), trener (`/trener`) i roditelj (`/roditelj`) mogu da instaliraju aplikaciju; otvara se na `/start`, koji svakog vodi na njegovu stranicu. Obaveštenja uključuju samo roditelji. Na iPhone-u (iOS 16.4+) prvo ide „Share → Add to Home Screen“ u Safari-ju.

Push radi samo preko HTTPS-a (ili na `localhost`) i traži VAPID ključeve: `npx web-push generate-vapid-keys`, pa `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` i `VAPID_SUBJECT` u env. Ne menjaj ključeve posle puštanja, jer postojeće pretplate prestaju da rade.

Obaveštenje se šalje za: poruku trenera/admina, turnir, novu i plaćenu članarinu i izmenu rasporeda treninga.

## Vercel

1. Push-uj repo
2. Importuj projekat na [Vercel](https://vercel.com)
3. Framework: Next.js (detektuje se sam)
4. Dodaj iste env varijable u Project Settings → Environment Variables
5. Deploy

MongoDB Atlas mora da dozvoli pristup sa `0.0.0.0/0` (Vercel serverless IP-ovi nisu fiksni).

## Struktura

```
src/
  app/           # Next.js stranice i /api rute
  api/           # Axios klijent
  components/    # Layout, auth guard
  contexts/      # Auth
  lib/           # MongoDB, JWT
  views/         # UI stranice
  types/
```
