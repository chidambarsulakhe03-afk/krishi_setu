# KisanSetu Architecture & System Design

KisanSetu is an integrated digital agriculture platform engineered specifically for Indian farmers, buyers, agricultural input vendors, equipment owners, and agronomists/veterinarians.

## High-Level System Architecture

```mermaid
graph TD
    subgraph Clients
        Web[React Web App - Vite / Tailwind / TS]
        Mobile[React Native Mobile App - Expo / TS]
    end

    subgraph API Gateway / Backend
        API[Express.js REST API Server - Node.js / TypeScript]
        Auth[JWT Authentication & RBAC Engine]
        WeatherSvc[Weather & Agro-Advisory Service]
        MarketSvc[Marketplace & Crop Trading Engine]
        BookingSvc[Equipment & Vet Consultation Booking]
    end

    subgraph AI Microservice
        FastAPI[Python FastAPI AI Disease Engine]
        Model[Plant Disease Classifier & Knowledge Base]
    end

    subgraph Persistence Layer
        MongoDB[(MongoDB Database / Mongoose ORM)]
        StaticStorage[(Upload Storage / Static Assets)]
    end

    Web -->|REST API Requests| API
    Mobile -->|REST API Requests| API
    API --> Auth
    API --> WeatherSvc
    API --> MarketSvc
    API --> BookingSvc
    API -->|HTTP Proxy / Predict Request| FastAPI
    FastAPI --> Model
    API --> MongoDB
    API --> StaticStorage
```

## Core Modules & Data Flows

1. **Authentication & Multi-Role Authorization (RBAC)**
   - Roles: `farmer`, `buyer`, `seller`, `expert`, `admin`.
   - Single sign-on with tokenized session control (`jwt`).
   - Server-side permission guards on every sensitive endpoint.

2. **Agricultural Input Marketplace**
   - Certified seeds, fertilizers, bio-nutrients, irrigation parts, farm tools.
   - Real stock/inventory management with order status lifecycle (`pending`, `confirmed`, `shipped`, `delivered`, `cancelled`).

3. **Crop Marketplace (Mandi & Direct Farmer-to-Buyer Trading)**
   - Farmers list harvest with crop type, quantity, moisture/quality grade, harvest date, location, and minimum expected price.
   - Wholesale buyers / APMC traders inspect listings and submit binding price offers.
   - Farmers accept or reject offers, generating an agreed trade contract.

4. **Farm Equipment Rental Directory**
   - Tractors, rotavators, power tillers, drone sprayers, harvesters with daily/hourly rental rates.
   - Availability checking, request submissions, rental tracking, and cancellation rules.

5. **Agricultural Expert & Veterinary Consultation**
   - Verified agronomists, soil specialists, and livestock veterinary doctors.
   - Direct appointment scheduling with farm case descriptions and photo attachments.

6. **AI Crop Doctor & Disease Screening**
   - Multi-crop leaf disease classification (Tomato, Potato, Rice, Corn, Wheat, Cotton, etc.).
   - Model confidence, organic & chemical remediation guidelines, prevention measures, and expert referral links.

7. **Agro-Weather Forecast & Crop Calendar Reminders**
   - Real-time weather, 7-day temperature/humidity/rainfall outlook.
   - Tailored agricultural warnings (spray conditions, frost risk, harvest drying windows).

8. **Government Schemes & Farmer Welfare Directory**
   - PM-KISAN, PM Fasal Bima Yojana (Crop Insurance), Soil Health Card, PM Krishi Sinchayee Yojana, Kisan Credit Card.
   - Eligibility criteria, required documentation checklists, and verified direct portals.
