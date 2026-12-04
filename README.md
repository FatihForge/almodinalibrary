# Al-Madina Library & Shop (Kushtia)

Full-stack e-commerce & library management platform for **আল-মদিনা লাইব্রেরি এন্ড শপ, কুষ্টিয়া**.

- **Developed by:** FatihForge
- **Contributors:** FatihForge
- **License:** Proprietary — All Rights Reserved. See [LICENSE](./LICENSE).

---

## Project Progress Status

- [x] **Phase 1 — Requirement Analysis:** Business rules, category tree, Kushtia/nationwide delivery rates, payment methods, and security requirements finalized.
- [x] **Phase 2 — Project Folder Structure:** Modular separation (`backend/`, `frontend/`, `docs/`) and architecture blueprint created.
- [x] **Phase 3 — Backend Development (Completed & Verified):** Full TypeScript + Node.js + Express + MongoDB/Mongoose REST API implemented and verified end-to-end across all 14 modules.
- [x] **Phase 4 — API Documentation (Completed):** Interactive Swagger (OpenAPI 3.0) at `/api-docs` + importable Postman collection in `docs/`.
- [ ] **Phase 5 — Frontend Development (Next):** Next.js (App Router, TypeScript, Tailwind CSS) Rokomari-inspired Bangla/English hybrid storefront & Admin Dashboard.

---

## Architecture & How Everything Works

### Folder Layout
```text
Madina Library/
├── backend/                   # TypeScript + Express + MongoDB + Mongoose REST API
│   ├── src/
│   │   ├── config/            # env validation (Zod), MongoDB connect, CORS, Cloudinary, Swagger OpenAPI 3.0
│   │   ├── models/            # 11 Mongoose models (User, Category, Author, Publisher, Product, Cart, Order, Coupon, Review, Banner, ShopSetting)
│   │   ├── validators/        # Strict Zod request schemas
│   │   ├── middlewares/       # JWT auth, Admin-only guard, rate limiters, upload, uniform 404/error handler
│   │   ├── services/          # Business logic (Google Books + Open Library lookup, atomic stock/order service, category tree, etc.)
│   │   ├── controllers/       # Route handlers
│   │   ├── routes/            # /api/v1/* modular routes
│   │   ├── seed/              # Idempotent Admin, nested Categories & ShopSetting seeder
│   │   └── utils/             # ApiError, ApiResponse, asyncHandler, JWT, bcrypt, Bangla-safe slugify, pagination
│   ├── uploads/               # Local image upload fallback when Cloudinary is not set
│   └── .env.example           # Environment template (copy to .env before running)
├── docs/
│   ├── backend-architecture.md
│   └── al-madina-library.postman_collection.json
├── frontend/                  # Reserved for Phase 5 (Next.js + TypeScript)
├── LICENSE                    # Proprietary — All Rights Reserved (FatihForge)
└── README.md
```

### Key Implemented Backend Features
1. **Dynamic Multi-Level Categories (`Category`):**
   - Supports unlimited `parent -> child -> sub-child` nesting with precomputed `ancestors[]` and `level` for fast parent-to-descendant product filtering.
   - Pre-seeded tree includes:
     - `Books` (`Theoretical`, `General`, `Academic`, `Koumi`, `Historical`, `Uponnash`, `Child`)
     - `Educational Accessories` (`Khata`, `Kolom`, `Colors`, `Geometry Box`, `File`)
     - `Perfume + Ator`
     - `Chocolates`
     - `Accessories` (`Tupi`, `Zainamaz`)
     - `Show Pieces & Gift Items` (`Wallmate`, `Gadget`, `Calligraphy`)
   - Admin can create, rename, move, or hide categories anytime.

2. **Book Auto-Suggest Lookup (`GET /api/v1/admin/books/lookup?q=...`):**
   - Queries **Google Books API** (uses optional `GOOGLE_BOOKS_API_KEY` if set in `.env`) and automatically falls back to **Open Library Search API** if Google Books hits rate/quota limits (`429`) or returns empty results.
   - Returns normalized metadata (`title`, `authors`, `publisher`, `publishedDate`, `pageCount`, `isbn10`, `isbn13`, `coverImageUrl`) to auto-fill product creation.
   - Sample-page / "Ektu Pore Dekhun" preview is intentionally excluded.

3. **Products & Bilingual Search (`Product`):**
   - Supports both books (`bookDetails` with auto-linked `Author` & `Publisher`) and shop items with optional `variants[]` (e.g., `3ml / 6ml / 12ml` Ator, sizes, packs).
   - Preserves Bangla characters in slugs (`slugify.ts`) and uses MongoDB text index with `default_language: 'none'` and `language_override: 'textIndexLanguage'` so Bengali/Arabic book metadata works without stemmer errors.

4. **Guest Checkout, Delivery Charges & Manual Payments (`Order`):**
   - Login is **optional** for placing orders; guests and logged-in customers can track orders via `POST /api/v1/orders/track` using `orderNumber` + `phone`.
   - **Delivery Charges (server-calculated, no free-delivery threshold):**
     - `shop_pickup`: **0 BDT**
     - `kushtia` (Kushtia City / District): **50 BDT**
     - `outside_kushtia` (All Bangladesh): **120 BDT**
   - **Payments:** `cod`, `bkash`, `nagad`, `rocket` (manual `transactionId` + sender number/last digits required for mobile banking; verified by Admin).
   - **Atomic Stock Handling:** Conditional atomic stock deduction with rollback compensation on failure, plus automatic stock restoration when an Admin cancels an order.
   - **Printable Invoice:** `GET /api/v1/admin/orders/:id/invoice` returns structured shop + order + payment invoice data.

5. **Security & Anti-Spam:**
   - `bcryptjs` password hashing, JWT access/refresh tokens (`refreshTokenHash` stored hashed in DB), strict `authenticate` + `requireAdmin` middleware (Admin-only control; no staff role).
   - Rate limiting via `express-rate-limit` on auth (`10/15m`), orders/tracking/coupons (`15/15m`), external book lookup (`40/15m`), and general `/api/v1` (`250/15m`).
   - `helmet`, strict `cors`, `Zod` validation, and uniform `401`/`403`/`404` responses that never expose internal paths or stack traces.

---

## Setup & Running Locally (Backend)

```bash
cd backend
npm install
```

1. Copy `backend/.env.example` to `backend/.env` and update `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ADMIN_PASSWORD`, and shop/payment numbers.
2. Seed the initial Admin account, Category tree, and Shop Settings:
   ```bash
   npm run seed
   ```
3. Run development server:
   ```bash
   npm run dev
   ```
4. Typecheck & production build:
   ```bash
   npm run typecheck
   npm run build
   npm start
   ```

### API Docs & Testing
- **Swagger UI:** `http://localhost:5000/api-docs` (toggleable via `ENABLE_SWAGGER=true|false` in `.env`)
- **OpenAPI JSON:** `http://localhost:5000/api-docs.json`
- **Postman Collection:** Import [docs/al-madina-library.postman_collection.json](./docs/al-madina-library.postman_collection.json) into Postman.
- **Note on Default Seeded Admin:** Uses `ADMIN_EMAIL` / `ADMIN_PHONE` and `ADMIN_PASSWORD` from `.env` (change before deploying to production).

---

## Next Phase (Frontend — Upcoming)
- Initialize Next.js (App Router, TypeScript, Tailwind CSS) inside `frontend/`
- Build Rokomari-inspired Bangla + English hybrid storefront, category mega-menu, bilingual search, guest checkout, order tracking, and full Admin Dashboard.
