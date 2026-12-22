# KisanSetu Setup & Run Instructions

## Prerequisites
- **Node.js**: v18.0.0+ (Tested with v24.15.0)
- **npm**: v9.0.0+ (Tested with v11.12.1)
- **Python**: 3.10+ (Tested with Python 3.14)
- **MongoDB**: Local development uses an embedded MongoDB database at `.data/mongodb`, so accounts and sessions survive API restarts. Set `USE_LOCAL_DB=false` to use `MONGODB_URI` (for example, Atlas). Set `USE_IN_MEMORY_DB=true` only for temporary tests or demos; its data is lost whenever the API stops. Production requires a persistent `MONGODB_URI`.

## Quick Start (Local Development)

### 1. Install Node Dependencies
From the monorepo root:
```bash
npm install
```

### 2. Configure Environment
Copy the `.env.example` to `.env`:
```bash
copy .env.example .env
```

### 3. Seed Demo Data
The API seeds demo accounts and listings automatically the first time the local database is empty. Do not run `npm run seed` unless you intend to reset the demo data.

### 4. Start Services

#### Backend API (Port 5000):
```bash
npm run dev:api
```
To use a temporary in-memory database for this PowerShell session without changing `.env`:
```powershell
$env:USE_IN_MEMORY_DB = "true"
npm.cmd run dev:api
```
The default local database is stored under `.data/mongodb` and is not included in Git. Demo data is seeded only when this database is empty.

#### Web Frontend (Port 5173):
```bash
npm run dev:web
```

#### AI Microservice (Port 8000):
```bash
cd services/ai
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

#### Mobile Application (Expo):
```bash
npm run dev:mobile
```

## Deploy a Public Demo (Render)

The root `render.yaml` configures one Render web service to build the monorepo, serve the web app, and run the API. Connect this repository in Render as a Blueprint and deploy the `kisan-setu` service.

Before deploying, set `MONGODB_URI` to a persistent MongoDB database and `GEMINI_API_KEY` to a newly generated key in the service's Render environment settings. Do not commit either value or reuse a key shared in chat. The blueprint generates a JWT secret and configures the frontend to call the same service's `/api` routes.

After deployment, the generated service URL is the public app URL; check `<service-url>/api/health` to verify the API. Render's free service may sleep while idle, so its first request can take longer.

## Development Demo Credentials

| Role | Unique ID | Password | Features Accessible |
|---|---|---|---|
| **Farmer** | `ramesh_patel` | `Farmer@123` | Crop market listings, crop doctor, weather, equipment bookings, supply shop |
| **Wholesale Buyer** | `vikram_agrawal` | `Buyer@123` | Crop lot browsing, price offer submission, trade negotiations |
| **Agri Supplier / Owner** | `basavaraj_s` | `Seller@123` | Product listings, tractor rentals, order fulfillment |
| **Agronomist / Vet** | `dr_rkpatil` | `Expert@123` | Patient/crop consultations, prescription notes, appointment management |
| **System Admin** | `krushisetu_admin` | `Admin@123` | Verification approvals, platform metrics, moderation |

These are seeded development accounts only; never use their passwords in production. Existing accounts without a unique ID can continue using their existing email or phone to sign in, then set a permanent ID once from Profile.
