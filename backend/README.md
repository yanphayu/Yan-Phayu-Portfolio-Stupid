# Yan Phayu Portfolio — Laravel CMS API

Laravel 13 + Sanctum REST API powering editable **Skills** and **Projects** cards for the React + WebGL portfolio.

## Run Locally (PHP 8.4)
```powershell
cd D:\yan-phayu-portfolio\backend
C:\wamp64\bin\php\php8.4.28\php.exe artisan serve --host=127.0.0.1 --port=8001
```
Then open `http://localhost:8000/admin` (Vite proxies `/api` to `http://127.0.0.1:8001`).

## Switch Database to WAMP MySQL or PostgreSQL
By default `backend/.env` uses local SQLite (`database/database.sqlite`) so it works immediately even when WAMP is stopped.

To switch to **WAMP MySQL**:
1. Start WAMP (`wampmysqld64`) and create a database named `yan_phayu_portfolio` in phpMyAdmin.
2. Update `backend/.env`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=yan_phayu_portfolio
   DB_USERNAME=root
   DB_PASSWORD=
   ```
3. Run migrations + seed:
   ```powershell
   C:\wamp64\bin\php\php8.4.28\php.exe artisan migrate --seed
   ```

To switch to **PostgreSQL** (e.g., Neon, Supabase, Render, Railway):
1. Set `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT=5432`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` in `.env`.
2. Run `php artisan migrate --seed`.

## Admin Credentials
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` (then run `php artisan db:seed` to update the admin password). **Always change the default password before deploying online.**

## Production Deployment (Vercel + Laravel Host)
1. Deploy `backend/` to any PHP 8.2–8.4 host (Render, Railway, Laravel Cloud, or VPS) with your MySQL/PostgreSQL credentials and `CORS_ALLOWED_ORIGINS=https://your-site.vercel.app`.
2. In your Vercel frontend project settings, add environment variable `VITE_API_URL=https://your-laravel-api-url` and redeploy.
