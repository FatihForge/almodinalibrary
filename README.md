# Al-Madina Library & Shop (Kushtia)

Full-stack e-commerce & library management platform for **আল-মদিনা লাইব্রেরি এন্ড শপ, কুষ্টিয়া**.

- **Developed & Maintained by:** [FatihForge](https://fatihforge.pages.dev)
- **Contributors:** FatihForge
- **License:** Proprietary — All Rights Reserved. See [LICENSE](./LICENSE).

---

## Project Completion Status

- [x] **Phase 1 — Requirement Analysis:** Business rules, multi-level category tree, Kushtia/nationwide delivery rates, manual MFS/COD payments, and security requirements finalized.
- [x] **Phase 2 — Project Folder Structure:** Modular separation (`backend/`, `frontend/`, `docs/`).
- [x] **Phase 3 — Backend Development (Completed & Verified):** TypeScript + Node.js + Express + MongoDB/Mongoose REST API implemented and verified end-to-end across all 14 modules.
- [x] **Phase 4 — API Documentation (Completed):** Interactive Swagger (OpenAPI 3.0) at `/api-docs` + importable Postman collection in `docs/`.
- [x] **Phase 5 — Frontend Storefront & Admin Dashboard (Completed & Verified):** Next.js 15 (App Router, React 19, TypeScript, Tailwind CSS v4) storefront with Rokomari-inspired Bangla/English hybrid typography, Guest Checkout, Order Tracking, Customer Account, and Responsive Admin Dashboard.

---

## Architecture & Folder Layout

```text
Madina Library/
├── backend/                   # TypeScript + Express + MongoDB + Mongoose REST API
│   ├── src/
│   │   ├── config/            # Zod env validation, MongoDB connect, CORS, Cloudinary, Swagger OpenAPI 3.0
│   │   ├── models/            # 11 Mongoose models (User, Category, Author, Publisher, Product, Cart, Order, Coupon, Review, Banner, ShopSetting)
│   │   ├── validators/        # Strict Zod request schemas
│   │   ├── middlewares/       # JWT auth, Admin-only guard, rate limiters, Multer upload, uniform error handler
│   │   ├── services/          # Google Books + Open Library lookup, atomic stock/order service, category tree, dashboard analytics
│   │   ├── controllers/       # Route handlers
│   │   ├── routes/            # /api/v1/* modular routes
│   │   ├── seed/              # Idempotent Admin, nested Categories & ShopSetting seeder
│   │   └── utils/             # ApiError, ApiResponse, asyncHandler, JWT, bcrypt, Bangla-safe slugify, pagination
│   ├── uploads/               # Local image upload fallback when Cloudinary is not set (gitignored)
│   └── .env.example           # Environment template (copy to .env before running)
├── frontend/                  # Next.js 15 App Router + TypeScript + Tailwind CSS v4
│   ├── public/images/         # Showcase hero visuals & product placeholder SVG
│   ├── src/
│   │   ├── app/
│   │   │   ├── (store)/       # Public storefront (Home, Shop, New Arrivals, Category, Product Detail, Cart, Checkout, Order Success, Track Order, Login, Register, Account, About, Contact)
│   │   │   └── admin/         # Responsive Admin Panel (Overview, Orders & Printable Invoice, Products & Book Lookup, Categories/Authors/Publishers, Coupons, Banners, Customers/Reviews, Settings)
│   │   ├── components/        # Reusable UI, Home, Layout, Product & Admin components
│   │   ├── lib/               # API client (JWT auto-refresh & X-Guest-Token), typed endpoints, hybrid formatting, BD locations, WhatsApp helper
│   │   ├── store/             # Zustand state stores (Auth, Cart, Wishlist, QuickVariant, Toast)
│   │   └── types/             # Strict TypeScript API interfaces
│   └── .env.example           # Frontend env template (copy to .env.local before running)
├── docs/
│   ├── backend-architecture.md
│   └── al-madina-library.postman_collection.json
├── LICENSE                    # Proprietary — All Rights Reserved (FatihForge)
└── README.md
```

---

## Key Features

### 1. Catalog & Dynamic Multi-Level Categories
- Supports unlimited `parent -> child -> sub-child` category nesting with precomputed `ancestors[]` and `level` for fast parent-to-descendant product filtering.
- Natural Bangla/English hybrid storefront taxonomy:
  - **বই (`books`)**: `থিওরেটিক্যাল`, `জেনারেল`, `একাডেমিক`, `কওমি`, `ইতিহাস ও ঐতিহ্য`, `উপন্যাস`, `শিশু-কিশোর`
  - **শিক্ষা উপকরণ (`educational-accessories`)**: `খাতা`, `কলম`, `রং ও কালার`, `Geometry Box`, `File`
  - **Perfume (`perfume`)**: `Men's Collection`, `Women's Collection`, `Ator`, `Oil Perfume`, `Perfume Decant`
  - **Chocolates (`chocolates`)**
  - **Accessories (`accessories`)**: `টুপি`, `জায়নামাজ`, `তাসবিহ`, `মিসওয়াক`
  - **Show Pieces & Gift Items (`show-pieces-gift-items`)**: `Wallmate`, `Islamic Gadget`, `Calligraphy`
  - **Kids Item (`kids-item`)**
  - **Food Item (`food-item`)**: `Honey`, `Dates`, `Dry Fruits`

### 2. Book Auto-Suggest Lookup & Multilingual Support
- Admin product creation includes **`GET /api/v1/admin/books/lookup?q=...`** querying **Google Books API** with automatic fallback to **Open Library Search API** on quota limits (`429`) or empty responses.
- One-click autofill populates book title, author, publisher, ISBN, page count, published year, description, and cover image.
- Bangla-safe slug generation (`slugify.ts`) and MongoDB text indexing (`default_language: 'none'`) ensure seamless Bengali, Arabic, and English search.

### 3. Storefront UX & Guest Checkout
- **Rokomari-Inspired Typography & Design:** Crisp white canvas with Emerald Forest (`#047857` / `#064E3B`) and Royal Gold (`#E5A923`) accents, scroll-reactive header, full-category Mega Menu, live search, slide-out mobile `SideDrawer`, and instant Cart Drawer.
- **Guest Checkout & Payments:** Login is optional for placing orders. Supports `shop_pickup` (`0 BDT`), `kushtia` (`50 BDT`), and `outside_kushtia` (`120 BDT`), coupon validation, and `cod`, `bkash`, `nagad`, `rocket` (with sender digits & `transactionId`).
- **Atomic Stock & Order Tracking:** Transactional stock reservation with rollback on failure, automatic restock on Admin cancellation, guest/member tracking (`/track-order`), and clean browser-printable customer receipt (`/order-success`) + Admin A4 invoices (`/admin/orders`).

### 4. Responsive Admin Dashboard (`/admin`)
- Strict `admin` role protection via unified `/login` routing.
- Real-time revenue & order pipeline analytics, Low Stock alerts, quick inline stock updates, multi-image upload (`Cloudinary` or local fallback), product variant management, category/author/publisher management, coupons, banners, customer blocking, review moderation, and dynamic shop/payment/delivery settings.

---

## Setup & Running Locally

### 1. Backend (`/backend`)
```bash
cd backend
npm install
```
1. Copy `backend/.env.example` to `backend/.env` and configure `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ADMIN_PASSWORD`, and shop/payment details.
2. Seed initial Admin account, Category tree, and Shop Settings:
   ```bash
   npm run seed
   ```
3. Run development server (`http://localhost:5000`):
   ```bash
   npm run dev
   ```
4. Typecheck & production build:
   ```bash
   npm run typecheck
   npm run build
   npm start
   ```

### 2. Frontend (`/frontend`)
```bash
cd frontend
npm install
```
1. Copy `frontend/.env.example` to `frontend/.env.local` and set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_MEDIA_URL`, and `NEXT_PUBLIC_WHATSAPP_NUMBER`.
2. Run development server (`http://localhost:3000`):
   ```bash
   npm run dev
   ```
3. Typecheck & production build:
   ```bash
   npm run typecheck
   npm run build
   npm start
   ```

### API Documentation
- **Swagger UI:** `http://localhost:5000/api-docs` (controlled via `ENABLE_SWAGGER=true|false` in `backend/.env`)
- **OpenAPI JSON:** `http://localhost:5000/api-docs.json`
- **Postman Collection:** [docs/al-madina-library.postman_collection.json](./docs/al-madina-library.postman_collection.json)
