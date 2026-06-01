# Qisas Kids API

Backend executable: `backend-app/`

Base path local: `http://127.0.0.1:8000/api/v1`

## Public

`GET /health`

Retourne l'etat de l'API.

`GET /catalog`

Retourne les prophetes actifs avec leur histoire resumee.

`GET /prophets/{prophet}/story`

Retourne un prophete avec son histoire, ses pages et ses questions de quiz.

`GET /duas`

Retourne les invocations par categorie.

## Profils

`POST /profiles`

Payload:

```json
{
  "name": "Yusuf",
  "avatar": "moon",
  "story_time": "20:30"
}
```

`GET /profiles/{profile}`

Retourne le profil enfant avec sa progression.

## Progression

`POST /profiles/{profile}/progress/story`

```json
{
  "prophet_id": 2
}
```

`POST /profiles/{profile}/progress/quiz`

```json
{
  "prophet_id": 2,
  "quiz_score": 5
}
```

## Parent Settings

`POST /parent-settings`

```json
{
  "pin": "1234",
  "daily_screen_limit_minutes": 30,
  "preferred_reciter": "Reciteur 1",
  "notification_preferences": {
    "story_reminder": true,
    "sleep_reminder": true
  }
}
```

## Subscriptions

`POST /subscriptions`

```json
{
  "provider": "apple",
  "plan": "monthly",
  "store_transaction_id": "transaction-id"
}
```

Status initial: `pending_verification`. En production, le backend doit verifier le receipt Apple / Google avant d'activer l'acces.

## Admin Content

`POST /admin/prophets`

```json
{
  "slug": "nuh",
  "name": "Nouh",
  "display_order": 2,
  "symbol": "boat",
  "is_premium": false,
  "is_active": true
}
```

`POST /admin/duas`

```json
{
  "title": "Avant de manger",
  "category": "repas",
  "arabic": "بسم الله",
  "transliteration": "Bismillah",
  "translation": "Au nom d'Allah",
  "symbol": "plate",
  "sort_order": 1
}
```

## A Ajouter En Production

- Migration eventuelle vers Laravel Sanctum si besoin d'un systeme de tokens standard.
- Authentification admin forte et interface CRUD complete.
- PIN hash via `Hash::make` cote backend pour les reglages cloud; PIN local configurable cote mobile.
- validation des achats StoreKit / Google Play Billing.
- stockage audio/images via S3 compatible ou disque prive.
- consentement parental et suppression des donnees.
- exports PDF du Coin Parents.
