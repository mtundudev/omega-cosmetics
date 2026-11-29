# Hosting ya bure — hatua kwa hatua

Lengo: **Supabase** (DB + picha), **Render** (backend, free plan), **Vercel** (frontend, Hobby). Gharama: bure, lakini angalia vizuizi mwishoni.

---

## Hatua 0 — Sukuma code kwenye GitHub (fanya kwenye terminal yako)

Kwenye mazingira hii hakuna credentials za GitHub, hivyo hii hatua ni yako:

```bash
cd /mnt/c/omega/omega-cosmetics
git push origin dev
```

Ikidai username/password: jina la GitHub + **Personal Access Token** (scope `repo`) kama password. Token: GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token.

---

## Hatua 1 — Supabase (bure)

1. Fungua https://supabase.com → **Start your project** → Sign up/Login (GitHub inafaa).
2. **New project**: jina, password ya DB (ihifadhi), region iliyo karibu, plan **Free**. Subiri ~2 minuti.
3. Project Settings → **Database** → nakili **Connection string** (chagua *Session pooler*). Ibadilishwe kuwa:
   ```
   postgresql+psycopg://USER:PASSWORD@HOST:5432/postgres?sslmode=require
   ```
   Hii ni `DATABASE_URL`.
4. Project Settings → **API** → nakili:
   - **Project URL** → `SUPABASE_URL` (mfano `https://abcdefgh.supabase.co`, **si** DB URL)
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (weka kwenye Render tu, kamwe kwenye frontend/Git)
5. Storage → **New bucket** → jina `omega-media` → weka **Public bucket** (au Public access kwa kusoma).

---

## Hatua 2 — Render backend (bure)

1. Fungua https://render.com → **Sign up with GitHub** → authorize repo.
2. **New + → Blueprint** → chagua `mtundudev/omega-cosmetics`, branch `dev`. Render itagundua `render.yaml` (`plan: free` tayari imewekwa).
3. Jaza variables zilizo na `sync: false` (ona meza hapa chini). Kisha **Apply**.
4. Subiri build. Start command ni:
   ```
   python backend/check_production.py && uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT
   ```
   Kama kuna makosa, logs zitaonyesha ujumbe kutoka `check_production.py`.
5. Pata URL ya huduma (mfano `https://omega-cosmetics-api.onrender.com`) na ujaribu:
   ```
   https://<api>/health            → {"status":"healthy","service":"backend"}
   https://<api>/api/v1/products   → 200
   https://<api>/api/v1/admin/me   → 200 (authenticated: false)
   ```

### Variables za Render

| Variable | Thamani |
|---|---|
| `DATABASE_URL` | Connection string ya Supabase pooler (hatua 1.3) |
| `SUPABASE_URL` | Project URL ya HTTPS (hatua 1.4) |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key |
| `ADMIN_PASSWORD` | password yenye ≥12 herufi |
| `SECRET_KEY` | random secret yenye ≥32 herufi |
| `FRONTEND_PUBLIC_URL` | `https://example.vercel.app` (placeholder hadi hatua 3) |
| `API_PUBLIC_URL` | URL halisi ya Render kutoka hatua 2.5 |
| `CORS_ORIGINS` | `["https://example.vercel.app"]` (ilingane na `FRONTEND_PUBLIC_URL`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | SMTP yako |
| `CONTACT_TO_EMAIL`, `ORDER_NOTIFICATION_EMAIL` | email za duka |
| `BRAND_EMAIL`, `BRAND_PHONE` | maelezo ya duka |

Zilizokwishawekwa kwenye `render.yaml`: `APP_ENV=production`, `PAYMENT_MODE=manual`, `MEDIA_STORAGE=supabase`, `COOKIE_SECURE=true`, `COOKIE_SAMESITE=none`, `SUPABASE_STORAGE_BUCKET=omega-media`, `SMTP_PORT=587`.

---

## Hatua 3 — Vercel frontend (bure / Hobby)

1. Fungua https://vercel.com → **Sign up with GitHub** → authorize repo.
2. **Add New → Project** → Import `mtundudev/omega-cosmetics`. Framework itagunduliwa kama Next.js. Usibadilishe build command (`vercel.json` inatumia `npm run build:production`).
3. Kabla ya **Deploy**, weka Environment Variables:
   ```
   NEXT_PUBLIC_API_BASE_URL=https://omega-cosmetics-api.onrender.com/api/v1
   NEXT_PUBLIC_SITE_URL=https://<jina-lako>.vercel.app
   ```
   `<jina-lako>` itapatikana baada ya deploy; unaweza kuiweka baadaye kwenye Settings → Environment Variables kisha Redeploy.
4. **Deploy**. Subiri build. Pata URL, mfano `https://omega-cosmetics.vercel.app`.

---

## Hatua 4 — Unganisha tena backend kwenye domain halisi ya frontend

Rudi Render → service → **Environment** → badilisha:

```
FRONTEND_PUBLIC_URL=https://omega-cosmetics.vercel.app
CORS_ORIGINS=["https://omega-cosmetics.vercel.app"]
```

Hifadhi; Render itaredeploy. Kwenye Vercel, hakikisha `NEXT_PUBLIC_SITE_URL` inalingana na URL halisi (ikibadilika, redeploy).

---

## Hatua 5 — Jaribio la mwisho (smoke test)

- [ ] Kurasa zote zifunguke: `/`, `/bidhaa`, `/huduma`, `/kikapu`, `/maoni`, `/picha`, `/wasiliana`, `/kuhusu`, `/admin/mauzo`
- [ ] Admin alogin kutoka Vercel, kisha dashibodi ionyeshe data (hii inathibitisha `SameSite=none` + CORS)
- [ ] Upload picha kwenye admin → URL iwe `https://<project>.supabase.co/...` na ionekane kwenye duka
- [ ] Weka oda ya manual → barua pepe ya arifa ifike
- [ ] `/sitemap.xml` na `/robots.txt` zionyeshe domain ya Vercel, si `localhost`
- [ ] `GET /api/v1/orders/<ref>` bila token → `401`; na token sahihi → `200`

---

## Vizuizi vya bure (muhimu kujua)

- **Render Free**: huduma huzimika baada ya ~15 min bila trafiki; reqeust ya kwanza inaweza kuchukua ~30–50s. Pia kuna kikomo cha saa kwa mwezi. Kwa biashara, upgrade Starter.
- **Supabase Free**: database husimamishwa baada ya ~wiki 1 bila matumizi; ufungue dashboard ili iwake tena. Storage ~1GB.
- **Vercel Hobby**: bure kwa matumizi ya kibinafsi / isiyo ya kibiashara. Kwa duka la biashara, Vercel Pro inahitajika; mbadala wa bure ni Cloudflare Pages.

---

## Matatizo ya kawaida

- `Production configuration error: ...` kwenye Render → soma ujumbe; mara nyingi `SUPABASE_URL` imewekwa DB connection string au `CORS_ORIGINS` hailingani na `FRONTEND_PUBLIC_URL`.
- Admin login inafaulu lakini dashboard inarudi login → `COOKIE_SAMESITE=none` + `COOKIE_SECURE=true` + CORS origin halisi.
- Picha hazionekani → bucket `omega-media` iwe public; `SUPABASE_URL` iwe HTTPS project URL.
- Build ya Vercel inakataa → weka `NEXT_PUBLIC_*` kabla ya build, zote HTTPS.
