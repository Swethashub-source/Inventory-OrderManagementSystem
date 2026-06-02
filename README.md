# Inventory & Order Management System

Full-stack inventory, customer, and order management app built with React, FastAPI, PostgreSQL, Docker, and Docker Compose.

This app is built for the seller or business operator. It tracks products, customers, orders, stock levels, and summary metrics from the business side. It is not a customer storefront.

## What you need to set up

1. Install Docker Desktop.
2. Install Git.
3. For local non-Docker development, install Python 3.12+ and Node.js 20+.
4. Create environment files from the examples:
   - `backend/.env.example` to `backend/.env`
   - `frontend/.env.example` to `frontend/.env`

## Run With Docker

Use this if you want the simplest path. Docker will start PostgreSQL, the backend API, and the frontend.

```bash
docker compose up --build
```

Open:

- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Backend health: http://localhost:8000/health

To stop everything:

```bash
docker compose down
```

To remove the PostgreSQL volume too:

```bash
docker compose down -v
```

## Run Without Docker

Use this if you want to develop against local Python and Node.js processes.

1. Start PostgreSQL locally, or use Docker only for the database.
2. Create a database and user.
3. Point the backend to that database with `DATABASE_URL`.
4. Start the backend with Uvicorn.
5. Start the frontend with Vite.

Example commands:

```bash
# backend
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

```bash
# frontend
cd frontend
npm install
npm run dev
```

Frontend usually runs on http://localhost:5173 in local dev, while the backend runs on http://localhost:8000.

## PostgreSQL Setup

If you are new to PostgreSQL, the easiest option is to let Docker create it for you. The `db` service in `docker-compose.yml` creates:

- Database name: `inventory_db`
- Username: `inventory_user`
- Password: `inventory_password`
- Hostname inside Compose: `db`
- Port: `5432`

If you want PostgreSQL installed locally instead of Docker:

1. Install PostgreSQL from the official installer.
2. Open pgAdmin or the `psql` tool.
3. Create a database named `inventory_db`.
4. Create a user named `inventory_user` with a password.
5. Grant that user access to `inventory_db`.
6. Set `DATABASE_URL` in `backend/.env` to point to your local server.

Example local `DATABASE_URL`:

```env
DATABASE_URL=postgresql+psycopg2://inventory_user:your_password@localhost:5432/inventory_db
```

If you only want a quick test and do not want to learn PostgreSQL internals yet, use Docker Compose first. That is the easiest and safest setup.

## Backend API

- `POST /products`
- `GET /products`
- `GET /products/{id}`
- `PUT /products/{id}`
- `DELETE /products/{id}`
- `POST /customers`
- `GET /customers`
- `GET /customers/{id}`
- `DELETE /customers/{id}`
- `POST /orders`
- `GET /orders`
- `GET /orders/{id}`
- `DELETE /orders/{id}`
- `GET /dashboard/summary`

## Environment variables

### Backend

- `APP_NAME`: display name used by the FastAPI app.
- `APP_ENV`: use `development` locally and `production` on Render.
- `DATABASE_URL`: PostgreSQL connection string. Use localhost locally, Docker's `db` hostname inside Compose, and Render's internal Postgres URL in production.
- `BACKEND_CORS_ORIGINS`: comma-separated frontend URLs allowed to call the API.
- `LOW_STOCK_THRESHOLD`: product quantity that counts as low stock.

### Frontend

- `VITE_API_BASE_URL`: backend API base URL. For Vite, this is baked into the frontend during `npm run build`.

## Deployment guidance

The project is ready for Render with `render.yaml`, but you can also create services manually.

### Render values

Create or connect a Render Postgres database first. Then set these variables:

Backend web service:

```env
APP_ENV=production
DATABASE_URL=<Render internal Postgres URL>
BACKEND_CORS_ORIGINS=https://your-frontend.onrender.com
LOW_STOCK_THRESHOLD=5
APP_NAME=Inventory & Order Management System
```

Frontend static site:

```env
VITE_API_BASE_URL=https://your-backend.onrender.com
```

Use the internal Render Postgres URL for `DATABASE_URL` when the backend and database are both on Render. Do not commit production database URLs to `.env`, `.env.example`, or source code.

The backend Dockerfile reads Render's `PORT` variable automatically. Locally it falls back to port `8000`.

### Local values

Use these files for development only:

- `backend/.env`
- `frontend/.env`

Those local files should contain localhost or Docker Compose values. They should not contain production keys.

## Push To Git

After verifying locally:

1. Run `git status` and review the changed files.
2. Commit your changes.
3. Push to your Git remote.

Example:

```bash
git add .
git commit -m "Build inventory and order management system"
git push origin main
```

Example:

- Backend URL: `https://your-backend.onrender.com`
- Frontend URL: `https://your-frontend.vercel.app`
- `BACKEND_CORS_ORIGINS=https://your-frontend.vercel.app`
- `VITE_API_BASE_URL=https://your-backend.onrender.com`

## Notes

- Product SKU is unique.
- Customer email is unique.
- Orders reduce inventory automatically.
- Orders are blocked when stock is insufficient.
- Order total is computed by the backend.

## Business Perspective

The product owner view should focus on operational tracking:

- Which products exist and how much stock is available.
- Which customers are in the system.
- Which customer placed which order.
- What was sold, in what quantity, and for how much.
- Which products are running low.
- Overall summary metrics for stock and sales activity.

That is exactly how this app is structured now.
