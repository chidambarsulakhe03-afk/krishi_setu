# KisanSetu REST API Specification

Base URL: `/api`

All success responses return structured JSON:
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional descriptive status message"
}
```
All errors return consistent format:
```json
{
  "success": false,
  "error": "Error message explanation",
  "code": "ERROR_CODE",
  "details": []
}
```

## Authentication & Users
- `GET /api/auth/unique-id-availability?uniqueId=...` — Check a 3-30 character ID (letters, numbers, underscores)
- `POST /api/auth/register` — Register with a unique ID and a public role (farmer, buyer, seller, or doctor); admin registration is forbidden
- `POST /api/auth/login` — Login with unique ID and password; legacy accounts without an ID can still use their existing email/phone during migration
- `POST /api/auth/refresh` — Rotate the HTTP-only refresh cookie and issue a 15-minute access token
- `POST /api/auth/logout` — Revoke the current refresh session
- `GET  /api/auth/me` — Retrieve current authenticated session profile
- `PUT  /api/users/profile` — Update profile; existing legacy accounts may set their permanent unique ID once
- `GET  /api/auth/sessions` — List active devices for the authenticated account
- `DELETE /api/auth/sessions/:id` — Revoke one device session
- `DELETE /api/auth/sessions/logout-all` — Revoke all device sessions
- `GET /api/admin/doctors/applications` — (Admin) List pending doctor applications and credentials
- `PUT /api/admin/doctors/applications/:id` — (Admin) Approve or reject a doctor application

Refresh tokens are stored as SHA-256 hashes in MongoDB. Configure a strong `JWT_SECRET` and the exact web origin in `CLIENT_URL` for production.

## Products & Agricultural Supplies
- `GET    /api/products` — Filter products by category, search query, in-stock, price range, with pagination
- `GET    /api/products/:id` — Get product detail with seller profile & reviews
- `POST   /api/products` — (Seller/Admin) Create new agricultural product listing
- `PUT    /api/products/:id` — (Seller/Admin) Update product details/stock
- `DELETE /api/products/:id` — (Seller/Admin) Delete product listing
- `POST   /api/products/order` — Place order for supplies with item quantities and delivery address
- `GET    /api/products/orders/my-orders` — Get authenticated buyer/farmer supply orders
- `GET    /api/products/orders/seller-orders` — (Seller) Get incoming orders for fulfillment

## Crop Marketplace & Mandi Trading
- `GET    /api/crop-listings` — Browse farmer crop lots (filter by crop, state, grade, max price)
- `GET    /api/crop-listings/:id` — Detailed crop lot view with harvest info, photos, and offer status
- `POST   /api/crop-listings` — (Farmer) Publish harvest crop lot
- `PUT    /api/crop-listings/:id` — (Farmer/Admin) Update or close crop lot
- `DELETE /api/crop-listings/:id` — (Farmer/Admin) Remove crop listing
- `POST   /api/crop-listings/:id/offers` — (Buyer) Submit price counter-offer per quintal
- `GET    /api/crop-listings/:id/offers` — View offers made on this listing
- `PUT    /api/offers/:id/status` — (Farmer) Accept or reject buyer's offer

## Equipment Rental Directory
- `GET    /api/equipment` — Browse equipment available for hire with location & price filters
- `GET    /api/equipment/:id` — View equipment specs, operational capacity, owner contact
- `POST   /api/equipment` — (Seller/Owner) List equipment for hire
- `PUT    /api/equipment/:id` — (Owner) Update equipment rates/availability
- `POST   /api/equipment/:id/bookings` — Request rental booking for specified dates/hours
- `GET    /api/bookings/my` — Get user's equipment rental bookings
- `PUT    /api/bookings/:id/status` — (Owner/Admin) Accept, reject, or complete booking

## Agricultural Experts & Veterinary Consultations
- `GET    /api/experts` — Directory of verified agronomists, crop scientists & veterinarians
- `GET    /api/experts/:id` — View expert credentials, languages, consultation fee, rating
- `POST   /api/experts/:id/appointments` — Book virtual or field consultation
- `GET    /api/appointments/my` — View user's consultation requests & doctor prescription notes
- `PUT    /api/appointments/:id/status` — (Expert) Confirm, complete, or add advisory notes

## AI Crop Doctor
- `POST   /api/diagnosis/screen` — Upload leaf photo and select crop; triggers AI diagnosis
- `GET    /api/diagnosis/history` — Get logged past diagnoses with timestamps and treatment logs
- `GET    /api/diagnosis/:id` — Detailed diagnosis report with confidence, treatment, and expert referral

## Weather & Crop Planning
- `GET    /api/weather/current` — Current temperature, rainfall, humidity, wind, and ag-spray advisory
- `GET    /api/weather/forecast` — 7-day agricultural weather forecast
- `GET    /api/weather/reminders` — Crop-stage specific advisories and reminders

## Government Schemes
- `GET    /api/schemes` — Directory of Central and State agricultural welfare schemes
- `GET    /api/schemes/:id` — Scheme benefits, eligibility, documents, official portal links

## Admin & Platform Metrics
- `GET    /api/admin/stats` — Real platform KPI overview (farmers, sellers, trades, diagnoses)
- `GET    /api/admin/users` — List platform users with filter by role and verification status
- `PUT    /api/admin/users/:id/verify` — Approve seller or expert verification
- `GET    /api/admin/reports` — View abuse or counterfeit reports
