# Al-Madina Library & Shop (Kushtia) — Backend Architecture & Implementation Guide

**Developed by:** FatihForge | **License:** Proprietary — All Rights Reserved ([LICENSE](../LICENSE))

---

## 1. Tech Stack
- **Runtime & Language:** Node.js + TypeScript (`strict: true`)
- **Framework:** Express.js v4
- **Database & ODM:** MongoDB + Mongoose v8
- **Validation:** Zod
- **Auth & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, custom `authenticate` + `requireAdmin` + uniform `notFoundHandler` / `errorHandler` (zero internal path/stack leakage)
- **File Upload:** Multer (local `/uploads` by default, optional Cloudinary when `CLOUDINARY_*` env vars are set)
- **External Book Lookup:** Google Books Volumes API with automatic **Open Library Search API** fallback
- **API Documentation:** OpenAPI 3.0 (`swagger-ui-express` at `/api-docs`, toggled via `ENABLE_SWAGGER`) + Postman v2.1 collection (`docs/al-madina-library.postman_collection.json`)

---

## 2. Database Models (Mongoose — `backend/src/models/`)

1. **`User`** (`User.model.ts`)
   - `name`, `phone` (unique, normalized BD format), `email` (optional sparse unique), `passwordHash` (`select: false`), `role` (`'customer' | 'admin'`), `isBlocked`, `addresses[]`, `wishlist[]`, `refreshTokenHash` (`select: false`)
2. **`Category`** (`Category.model.ts`) — Unlimited nested multi-level tree
   - `name`, `nameBn`, `slug` (unique), `parent` (`ObjectId | null`), `ancestors[]` (`{ _id, name, nameBn, slug }`), `level`, `image`, `description`, `sortOrder`, `isActive`
3. **`Author`** & **`Publisher`** (`Author.model.ts`, `Publisher.model.ts`)
   - `name`, `nameBn`, `slug` (unique), `bio`/`description`, `image`/`logo`, `isActive`
4. **`Product`** (`Product.model.ts`) — Books + General Shop Items (no sample-page preview)
   - `title`, `titleBn`, `slug`, `sku`, `productType` (`'book' | 'educational_accessory' | 'perfume_ator' | 'chocolate' | 'accessory' | 'gift_item' | 'other'`)
   - `category` (primary leaf), `categories[]` (category + ancestors for subtree queries)
   - `price`, `discountPrice`, `stock`, `lowStockThreshold`, `images[]`, `shortDescription`, `description`, `tags[]`, `isFeatured`, `isActive`, `soldCount`, `ratingsAverage`, `ratingsCount`
   - `bookDetails`: `author`, `authorName`, `publisher`, `publisherName`, `isbn`, `edition`, `pages`, `language`, `coverType`, `publishedYear`, `googleBookId`
   - `variants[]`: `{ _id, name, nameBn, sku, price, discountPrice, stock }`
   - Text index configured with `default_language: 'none'` and `language_override: 'textIndexLanguage'` so Bengali/Arabic values in `bookDetails.language` never trigger MongoDB stemmer errors.
5. **`Cart`** (`Cart.model.ts`)
   - `user` (nullable sparse), `guestToken` (nullable sparse via `X-Guest-Token`), `items[]` (`product`, `variantId`, `quantity`)
6. **`Order`** (`Order.model.ts`) — Guest & Authenticated Checkout
   - `orderNumber` (`AML-YYYYMMDD-XXXX`), `user` (nullable)
   - `customerInfo`: `name`, `phone`, `email?`, `district`, `upazila?`, `addressLine`, `note?`
   - `deliveryZone`: `'shop_pickup' | 'kushtia' | 'outside_kushtia'`
   - `deliveryCharge`: Server-computed from `ShopSetting` (`0 | 50 | 120` BDT; no free-delivery threshold)
   - `items[]`: `{ product, title, titleBn, slug, image?, variantId?, variantName?, unitPrice, quantity, subtotal }`
   - `subtotal`, `discount`, `couponCode?`, `totalAmount`
   - `paymentMethod`: `'cod' | 'bkash' | 'nagad' | 'rocket'`
   - `paymentStatus`: `'pending' | 'submitted' | 'verified' | 'failed' | 'refunded'`
   - `paymentDetails`: `{ senderNumber?, senderLastDigits?, transactionId?, paidAmount?, verifiedBy?, verifiedAt?, note? }`
   - `orderStatus`: `'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'`
   - `statusHistory[]`: `{ status, note?, updatedBy?, updatedAt }`
   - Uses atomic conditional stock decrements (`findOneAndUpdate` with `stock >= qty`) and rollback compensation on failure (compatible with both standalone MongoDB and Atlas clusters), plus automatic stock restoration upon Admin order cancellation.
7. **`Coupon`** (`Coupon.model.ts`), **`Review`** (`Review.model.ts`), **`Banner`** (`Banner.model.ts`), **`ShopSetting`** (`ShopSetting.model.ts`)

---

## 3. API Endpoint Groups (`/api/v1`)

### Public & Customer Endpoints
- `GET /health`
- `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/me`, `PATCH /auth/change-password`, `POST /auth/addresses`, `DELETE /auth/addresses/:id`, `POST /auth/wishlist/:id`
- `GET /categories`, `GET /categories/:slug`
- `GET /authors`, `GET /publishers`
- `GET /products`, `GET /products/:slug`
- `GET /products/:productId/reviews`, `POST /products/:productId/reviews` (Auth)
- `GET /banners`, `GET /settings/public`, `POST /coupons/validate`
- `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:itemId`, `DELETE /cart/items/:itemId`, `DELETE /cart`
- `POST /orders` (Guest + Auth), `POST /orders/track` (`orderNumber` + `phone`), `GET /orders/my` (Auth), `GET /orders/my/:id` (Auth)

### Admin-Only Endpoints (`/api/v1/admin/*` — `authenticate` + `requireAdmin`)
- `GET /admin/dashboard`
- `GET /admin/books/lookup?q=...` (Google Books + Open Library fallback)
- `POST /admin/upload`
- `GET /admin/categories`, `POST /admin/categories`, `PATCH /admin/categories/:id`, `DELETE /admin/categories/:id`
- `POST/PATCH/DELETE /admin/authors`, `POST/PATCH/DELETE /admin/publishers`
- `GET /admin/products`, `GET /admin/products/:id`, `POST /admin/products`, `PATCH /admin/products/:id`, `PATCH /admin/products/:id/stock`, `DELETE /admin/products/:id`
- `GET /admin/orders`, `GET /admin/orders/:id`, `PATCH /admin/orders/:id/status`, `PATCH /admin/orders/:id/payment`, `GET /admin/orders/:id/invoice`
- `GET /admin/users`, `PATCH /admin/users/:id/block`
- `GET/POST/PATCH/DELETE /admin/coupons`, `GET/PATCH/DELETE /admin/reviews`, `GET/POST/PATCH/DELETE /admin/banners`, `PATCH /admin/settings`

---

## 4. Security & Anti-Spam Design
- **Rate Limiting (`rateLimiter.middleware.ts`):**
  - Auth (`/auth/login`, `/auth/register`, `/auth/refresh`): `10` req / 15 min per IP
  - Orders, Tracking & Coupons (`/orders`, `/orders/track`, `/coupons/validate`): `15` req / 15 min per IP
  - External Book Lookup (`/admin/books/lookup`): `40` req / 15 min per IP
  - General API (`/api/v1`): `250` req / 15 min per IP
- **No Path/Internal Leakage:**
  - Protected routes return uniform `401 Authentication required` / `403 Access denied` without revealing route structures.
  - Unknown routes return generic `404 Resource not found` without echoing URLs, server file paths, or stack traces.
  - Swagger UI can be disabled in production via `ENABLE_SWAGGER=false`.
