# Mwongozo wa Production

Muundo unaotumiwa hapa: **frontend kwenye Vercel**, **FastAPI kwenye Render**, **Supabase** kwa database na Storage, na malipo ya **manual** (ankara/WhatsApp). Hii inaendana na `vercel.json` na `render.yaml` zilizopo kwenye repository.

> Usiweke siri kwenye Git. `.env`, `.env.local` na faili zilizojazwa hazitakiwi kwenye repository. Tumia template `backend/.env.production.example` kama orodha ya thamani zinazohitajika.

## 1. Supabase

1. Unda bucket ya umma (`public`) ya picha, kwa mfano `omega-media`. Weka jina lake kwenye `SUPABASE_STORAGE_BUCKET`.
2. Chukua **project URL** ya HTTPS (mfano `https://<project>.supabase.co`) kwa `SUPABASE_URL`. **Usiweke** database connection string hapa.
3. Chukua `service_role` key kwa `SUPABASE_SERVICE_ROLE_KEY` (backend pekee).
4. Chukua connection string ya PostgreSQL / session pooler kwa `DATABASE_URL`, mfano:
   `postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require`

## 2. Backend kwenye Render

Tumia Blueprint `render.yaml` au weka manually Web Service kutoka root ya repository:

- Build: `pip install -r backend/requirements.txt`
- Start: `python backend/check_production.py && uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT`
- Health check: `/health`
- Python: 3.13 (`runtime.txt`)

Thamani za `sync: false` kwenye `render.yaml` lazima zijazwe kwenye dashboard kabla ya kuanza:

`ADMIN_PASSWORD`, `SECRET_KEY`, `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FRONTEND_PUBLIC_URL`, `API_PUBLIC_URL`, `CORS_ORIGINS`, SMTP zote, `CONTACT_TO_EMAIL`, `ORDER_NOTIFICATION_EMAIL`, `BRAND_EMAIL`, `BRAND_PHONE`.

Mifano ya thamani zisizo siri:

```
APP_ENV=production
PAYMENT_MODE=manual
COOKIE_SECURE=true
COOKIE_SAMESITE=none
CORS_ORIGINS=["https://shop.example.com"]
FRONTEND_PUBLIC_URL=https://shop.example.com
API_PUBLIC_URL=https://api.example.com
```

`check_production.py` itakata startup kama kuna mipangilio isiyokamilika au isiyo salama, hivyo huduma haiendi live na config mbaya.

## 3. Frontend kwenye Vercel

Weka kwenye Vercel **kabla ya build** (NEXT_PUBLIC_* huingizwa kwenye bundle wakati wa build):

```
NEXT_PUBLIC_API_BASE_URL=https://api.example.com/api/v1
NEXT_PUBLIC_SITE_URL=https://shop.example.com
```

Build command ni `npm run build:production` (kutoka `vercel.json`). Hii inakagua kuwa URL zote ni HTTPS na kwamba API URL inaishia `/api/v1` kabla ya build kuanza.

## 4. Jaribio baada ya deployment

- `GET /health` kwenye API → `{"status":"healthy","service":"backend"}`
- Fungua kurasa zote: `/`, `/bidhaa`, `/huduma`, `/kikapu`, `/maoni`, `/picha`, `/wasiliana`, `/kuhusu`, `/admin/mauzo`
- Ingia kama admin kutoka domain ya frontend; kisha `/admin/me` lazima irudishe `authenticated: true` (hii inathibitisha `SameSite=none` + CORS)
- Pakia picha kwenye admin; URL yake iwe `https://<project>.supabase.co/...` na ionekane kwenye katalogi
- Weka oda ya manual; barua pepe ya arifa ifike kwenye `ORDER_NOTIFICATION_EMAIL`
- `sitemap.xml` na `robots.txt` zionyeshe domain halisi, si `localhost`
- `GET /api/v1/orders/<ref>` bila token → `401`; ukiwa na token sahihi → `200`

## 5. Kabla ya kutangaza

- Badilisha siri zote zilizowahi kuhifadhiwa kwenye `backend/.env` ya ndani (DB, SMTP app password, Supabase service key) kwa kuwa zilionekana wakati wa ukaguzi.
- Hakikisha `PAYMENT_MODE=manual`; `test` imekataliwa na `APP_ENV=production`.
- Weka admin password yenye angalau herufi 12 na `SECRET_KEY` yenye angalau herufi 32.
- Acha backup ya Supabase DB kabla ya migration yoyote.

Kwa maendeleo ya ndani, `.env` ya sasa (development, SQLite au DB ya majaribio, `PAYMENT_MODE=test`, `MEDIA_STORAGE=local`) bado inafanya kazi kama ilivyokuwa; haijaathiriwa.
