# KisanSetu Setup & Run Instructions

## Prerequisites
- **Node.js**: v18.0.0+ (Tested with v24.15.0)
- **npm**: v9.0.0+ (Tested with v11.12.1)
- **Python**: 3.10+ (Tested with Python 3.14)
- **MongoDB**: (Optional) In-memory MongoDB starts automatically when `MONGODB_URI` is blank, allowing zero-friction local development and testing. Alternatively, provide a standard MongoDB URI in `.env`.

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

### 3. Seed Realistic Agricultural Data
Populate the database with test farmers, certified supplies, crop lots, tractors, agronomists, weather calendars, and government schemes:
```bash
npm run seed
```

### 4. Start Services

#### Backend API (Port 5000):
```bash
npm run dev:api
```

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

## Default Demo Credentials

| Role | Email / Phone | Password | Features Accessible |
|---|---|---|---|
| **Farmer** | `farmer@kisansetu.in` | `Farmer@123` | Crop market listings, crop doctor, weather, equipment bookings, supply shop |
| **Wholesale Buyer** | `buyer@kisansetu.in` | `Buyer@123` | Crop lot browsing, price offer submission, trade negotiations |
| **Agri Supplier / Owner** | `seller@kisansetu.in` | `Seller@123` | Product listings, tractor rentals, order fulfillment |
| **Agronomist / Vet** | `expert@kisansetu.in` | `Expert@123` | Patient/crop consultations, prescription notes, appointment management |
| **System Admin** | `admin@kisansetu.in` | `Admin@123` | Verification approvals, platform metrics, moderation |
