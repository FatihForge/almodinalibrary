import { env } from './env';

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Al-Madina Library & Shop (Kushtia) API',
    version: '1.0.0',
    description:
      'REST API documentation for আল-মদিনা লাইব্রেরি এন্ড শপ, কুষ্টিয়া — Books, Educational Accessories, Perfume + Ator, Chocolates, Accessories & Gift Items.',
    contact: {
      name: 'Al-Madina Library & Shop',
      email: env.SHOP_EMAIL,
    },
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}/api/v1`,
      description: 'Local Development Server',
    },
  ],
  tags: [
    { name: 'Health', description: 'API health check' },
    { name: 'Auth', description: 'Customer & Admin authentication, profile, wishlist' },
    { name: 'Catalog', description: 'Public categories, authors, publishers, products & reviews' },
    { name: 'Cart', description: 'User & guest shopping cart' },
    { name: 'Orders', description: 'Guest & authenticated checkout, order tracking' },
    { name: 'Storefront', description: 'Banners, public shop settings & coupon validation' },
    { name: 'Admin - Dashboard & Media', description: 'Admin analytics & image uploads' },
    { name: 'Admin - Books Lookup', description: 'Google Books API auto-suggest search' },
    { name: 'Admin - Categories & Catalog', description: 'Nested categories, authors, publishers' },
    { name: 'Admin - Products', description: 'Product CRUD & stock management' },
    { name: 'Admin - Orders', description: 'Order workflow, payment verification & printable invoice' },
    { name: 'Admin - Management', description: 'Users, coupons, reviews, banners & shop settings' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      guestToken: {
        type: 'apiKey',
        in: 'header',
        name: 'X-Guest-Token',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validation failed' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['name', 'phone', 'password'],
        properties: {
          name: { type: 'string', example: 'Tariqul Islam' },
          phone: { type: 'string', example: '01712345678' },
          email: { type: 'string', example: 'tariq@example.com' },
          password: { type: 'string', example: 'Secret123' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['identifier', 'password'],
        properties: {
          identifier: { type: 'string', example: '01700000000', description: 'Phone or email' },
          password: { type: 'string', example: 'ChangeMe123!' },
        },
      },
      CategoryRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'Islamic History' },
          nameBn: { type: 'string', example: 'ইসলামের ইতিহাস' },
          slug: { type: 'string', example: 'islamic-history' },
          parent: { type: 'string', nullable: true, example: null },
          image: { type: 'string' },
          description: { type: 'string' },
          sortOrder: { type: 'integer', example: 1 },
          isActive: { type: 'boolean', example: true },
        },
      },
      ProductRequest: {
        type: 'object',
        required: ['title', 'category', 'price'],
        properties: {
          title: { type: 'string', example: 'Ar-Raheeq Al-Makhtum' },
          titleBn: { type: 'string', example: 'আর-রাহীকুল মাখতূম' },
          productType: {
            type: 'string',
            enum: [
              'book',
              'educational_accessory',
              'perfume',
              'perfume_ator',
              'chocolate',
              'accessory',
              'gift_item',
              'kids_item',
              'food_item',
              'other',
            ],
            example: 'book',
          },
          category: { type: 'string', example: '675000000000000000000001' },
          price: { type: 'number', example: 450 },
          discountPrice: { type: 'number', example: 360 },
          stock: { type: 'integer', example: 25 },
          images: { type: 'array', items: { type: 'string' } },
          shortDescription: { type: 'string' },
          description: { type: 'string' },
          tags: { type: 'array', items: { type: 'string' } },
          isFeatured: { type: 'boolean', example: true },
          bookDetails: {
            type: 'object',
            properties: {
              authorName: { type: 'string', example: 'Safiur Rahman Mubarakpuri' },
              publisherName: { type: 'string', example: 'Darussalam' },
              isbn: { type: 'string' },
              edition: { type: 'string' },
              pages: { type: 'integer', example: 540 },
              language: { type: 'string', example: 'Bengali' },
              coverType: { type: 'string', enum: ['hardcover', 'paperback', 'other'] },
              googleBookId: { type: 'string' },
            },
          },
          variants: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string', example: '6ml' },
                nameBn: { type: 'string', example: '৬ মি.লি.' },
                price: { type: 'number', example: 250 },
                discountPrice: { type: 'number', example: 220 },
                stock: { type: 'integer', example: 15 },
              },
            },
          },
        },
      },
      CreateOrderRequest: {
        type: 'object',
        required: ['customerInfo', 'deliveryZone', 'items', 'paymentMethod'],
        properties: {
          customerInfo: {
            type: 'object',
            required: ['name', 'phone', 'district', 'addressLine'],
            properties: {
              name: { type: 'string', example: 'Md. Rakibul Hasan' },
              phone: { type: 'string', example: '01712345678' },
              email: { type: 'string' },
              district: { type: 'string', example: 'Kushtia' },
              upazila: { type: 'string', example: 'Kushtia Sadar' },
              addressLine: { type: 'string', example: 'Boro Mosque Road, Kushtia' },
              note: { type: 'string' },
            },
          },
          deliveryZone: {
            type: 'string',
            enum: ['shop_pickup', 'kushtia', 'outside_kushtia'],
            example: 'kushtia',
          },
          items: {
            type: 'array',
            items: {
              type: 'object',
              required: ['productId', 'quantity'],
              properties: {
                productId: { type: 'string' },
                variantId: { type: 'string' },
                quantity: { type: 'integer', example: 1 },
              },
            },
          },
          couponCode: { type: 'string' },
          paymentMethod: {
            type: 'string',
            enum: ['cod', 'bkash', 'nagad', 'rocket'],
            example: 'cod',
          },
          paymentDetails: {
            type: 'object',
            properties: {
              senderNumber: { type: 'string', example: '01712345678' },
              senderLastDigits: { type: 'string', example: '5678' },
              transactionId: { type: 'string', example: 'TRX8A9B2C' },
              paidAmount: { type: 'number', example: 410 },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'API Health Check',
        responses: { 200: { description: 'API is healthy' } },
      },
    },

    // AUTH
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a customer account',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
        },
        responses: { 201: { description: 'Registered successfully' }, 409: { description: 'Duplicate phone/email' } },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login with phone or email + password',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: { 200: { description: 'Login successful' }, 401: { description: 'Invalid credentials' } },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Refresh access token',
        requestBody: {
          content: {
            'application/json': {
              schema: { type: 'object', properties: { refreshToken: { type: 'string' } } },
            },
          },
        },
        responses: { 200: { description: 'Token refreshed' } },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout current session',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Logged out' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get authenticated profile & wishlist',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Profile fetched' } },
      },
      patch: {
        tags: ['Auth'],
        summary: 'Update profile',
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            'application/json': {
              schema: { type: 'object', properties: { name: { type: 'string' }, email: { type: 'string' } } },
            },
          },
        },
        responses: { 200: { description: 'Profile updated' } },
      },
    },
    '/auth/change-password': {
      patch: {
        tags: ['Auth'],
        summary: 'Change password',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['currentPassword', 'newPassword'],
                properties: { currentPassword: { type: 'string' }, newPassword: { type: 'string' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Password updated' } },
      },
    },
    '/auth/addresses': {
      post: {
        tags: ['Auth'],
        summary: 'Add saved delivery address',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Address added' } },
      },
    },
    '/auth/addresses/{id}': {
      delete: {
        tags: ['Auth'],
        summary: 'Remove saved address',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Address removed' } },
      },
    },
    '/auth/wishlist/{id}': {
      post: {
        tags: ['Auth'],
        summary: 'Toggle product in wishlist',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Wishlist toggled' } },
      },
    },

    // CATALOG
    '/categories': {
      get: {
        tags: ['Catalog'],
        summary: 'List active categories (tree or flat)',
        parameters: [
          { name: 'format', in: 'query', schema: { type: 'string', enum: ['tree', 'flat'], default: 'tree' } },
        ],
        responses: { 200: { description: 'Categories fetched' } },
      },
    },
    '/categories/{slug}': {
      get: {
        tags: ['Catalog'],
        summary: 'Get category & direct children by slug',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Category fetched' } },
      },
    },
    '/authors': {
      get: {
        tags: ['Catalog'],
        summary: 'List authors',
        parameters: [{ name: 'search', in: 'query', schema: { type: 'string' } }],
        responses: { 200: { description: 'Authors fetched' } },
      },
    },
    '/publishers': {
      get: {
        tags: ['Catalog'],
        summary: 'List publishers',
        parameters: [{ name: 'search', in: 'query', schema: { type: 'string' } }],
        responses: { 200: { description: 'Publishers fetched' } },
      },
    },
    '/products': {
      get: {
        tags: ['Catalog'],
        summary: 'Search & filter products (Books & Shop items)',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Category ID or slug' },
          { name: 'productType', in: 'query', schema: { type: 'string' } },
          { name: 'author', in: 'query', schema: { type: 'string' } },
          { name: 'publisher', in: 'query', schema: { type: 'string' } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
          { name: 'featured', in: 'query', schema: { type: 'boolean' } },
          { name: 'inStock', in: 'query', schema: { type: 'boolean' } },
          {
            name: 'sort',
            in: 'query',
            schema: { type: 'string', enum: ['newest', 'price_asc', 'price_desc', 'bestseller', 'rating'] },
          },
        ],
        responses: { 200: { description: 'Paginated products' } },
      },
    },
    '/products/{slug}': {
      get: {
        tags: ['Catalog'],
        summary: 'Get single product details + related items by slug',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Product details' }, 404: { description: 'Not found' } },
      },
    },
    '/products/{productId}/reviews': {
      get: {
        tags: ['Catalog'],
        summary: 'List approved reviews for a product',
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Reviews fetched' } },
      },
      post: {
        tags: ['Catalog'],
        summary: 'Submit or update product review',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['rating'],
                properties: { rating: { type: 'integer', minimum: 1, maximum: 5 }, comment: { type: 'string' } },
              },
            },
          },
        },
        responses: { 201: { description: 'Review submitted' } },
      },
    },

    // CART
    '/cart': {
      get: {
        tags: ['Cart'],
        summary: 'Get user or guest cart',
        security: [{ bearerAuth: [] }, { guestToken: [] }],
        responses: { 200: { description: 'Cart fetched' } },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Clear cart',
        security: [{ bearerAuth: [] }, { guestToken: [] }],
        responses: { 200: { description: 'Cart cleared' } },
      },
    },
    '/cart/items': {
      post: {
        tags: ['Cart'],
        summary: 'Add item to cart',
        security: [{ bearerAuth: [] }, { guestToken: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['productId'],
                properties: {
                  productId: { type: 'string' },
                  variantId: { type: 'string' },
                  quantity: { type: 'integer', default: 1 },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Item added' } },
      },
    },
    '/cart/items/{itemId}': {
      patch: {
        tags: ['Cart'],
        summary: 'Update cart item quantity (0 removes item)',
        security: [{ bearerAuth: [] }, { guestToken: [] }],
        parameters: [{ name: 'itemId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', required: ['quantity'], properties: { quantity: { type: 'integer' } } },
            },
          },
        },
        responses: { 200: { description: 'Cart updated' } },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Remove item from cart',
        security: [{ bearerAuth: [] }, { guestToken: [] }],
        parameters: [{ name: 'itemId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Item removed' } },
      },
    },

    // ORDERS
    '/orders': {
      post: {
        tags: ['Orders'],
        summary: 'Place order (Guest checkout supported; login optional)',
        security: [{}, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateOrderRequest' } } },
        },
        responses: { 201: { description: 'Order created' } },
      },
    },
    '/orders/track': {
      post: {
        tags: ['Orders'],
        summary: 'Track order by Order Number & Phone',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['orderNumber', 'phone'],
                properties: {
                  orderNumber: { type: 'string', example: 'AML-20261204-A1B2' },
                  phone: { type: 'string', example: '01712345678' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Order status' }, 404: { description: 'Not found' } },
      },
    },
    '/orders/my': {
      get: {
        tags: ['Orders'],
        summary: 'Get authenticated customer orders',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Orders fetched' } },
      },
    },
    '/orders/my/{id}': {
      get: {
        tags: ['Orders'],
        summary: 'Get authenticated customer order detail',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Order fetched' } },
      },
    },

    // STOREFRONT
    '/banners': {
      get: {
        tags: ['Storefront'],
        summary: 'Get active homepage/promo banners',
        parameters: [{ name: 'position', in: 'query', schema: { type: 'string', enum: ['hero', 'promo'] } }],
        responses: { 200: { description: 'Banners fetched' } },
      },
    },
    '/settings/public': {
      get: {
        tags: ['Storefront'],
        summary: 'Get shop info, delivery charges & manual payment numbers',
        responses: { 200: { description: 'Public settings fetched' } },
      },
    },
    '/coupons/validate': {
      post: {
        tags: ['Storefront'],
        summary: 'Validate coupon code against cart subtotal',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['code', 'subtotal'],
                properties: { code: { type: 'string', example: 'MADINA10' }, subtotal: { type: 'number', example: 500 } },
              },
            },
          },
        },
        responses: { 200: { description: 'Coupon valid & discount amount' } },
      },
    },

    // ADMIN
    '/admin/dashboard': {
      get: {
        tags: ['Admin - Dashboard & Media'],
        summary: 'Admin analytics, revenue & low-stock alerts',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Dashboard data' }, 403: { description: 'Admin only' } },
      },
    },
    '/admin/upload': {
      post: {
        tags: ['Admin - Dashboard & Media'],
        summary: 'Upload up to 6 product/banner images',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  images: { type: 'array', items: { type: 'string', format: 'binary' } },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Uploaded image URLs' } },
      },
    },
    '/admin/books/lookup': {
      get: {
        tags: ['Admin - Books Lookup'],
        summary: 'Search Google Books by title/ISBN to auto-fill book details & cover image',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'q', in: 'query', required: true, schema: { type: 'string' }, example: 'রাহীকুল মাখতূম' },
          { name: 'maxResults', in: 'query', schema: { type: 'integer', default: 10 } },
        ],
        responses: { 200: { description: 'Normalized Google Books suggestions' } },
      },
    },
    '/admin/categories': {
      get: {
        tags: ['Admin - Categories & Catalog'],
        summary: 'List all categories (including inactive)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'format', in: 'query', schema: { type: 'string', enum: ['tree', 'flat'] } }],
        responses: { 200: { description: 'Categories fetched' } },
      },
      post: {
        tags: ['Admin - Categories & Catalog'],
        summary: 'Create root or nested category',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CategoryRequest' } } },
        },
        responses: { 201: { description: 'Category created' } },
      },
    },
    '/admin/categories/{id}': {
      patch: {
        tags: ['Admin - Categories & Catalog'],
        summary: 'Update or re-parent category',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CategoryRequest' } } },
        },
        responses: { 200: { description: 'Category updated' } },
      },
      delete: {
        tags: ['Admin - Categories & Catalog'],
        summary: 'Delete empty leaf category',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Category deleted' } },
      },
    },
    '/admin/authors': {
      post: {
        tags: ['Admin - Categories & Catalog'],
        summary: 'Create author',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Author created' } },
      },
    },
    '/admin/authors/{id}': {
      patch: {
        tags: ['Admin - Categories & Catalog'],
        summary: 'Update author',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Author updated' } },
      },
      delete: {
        tags: ['Admin - Categories & Catalog'],
        summary: 'Delete author',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Author deleted' } },
      },
    },
    '/admin/publishers': {
      post: {
        tags: ['Admin - Categories & Catalog'],
        summary: 'Create publisher',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Publisher created' } },
      },
    },
    '/admin/publishers/{id}': {
      patch: {
        tags: ['Admin - Categories & Catalog'],
        summary: 'Update publisher',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Publisher updated' } },
      },
      delete: {
        tags: ['Admin - Categories & Catalog'],
        summary: 'Delete publisher',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Publisher deleted' } },
      },
    },
    '/admin/products': {
      get: {
        tags: ['Admin - Products'],
        summary: 'List all products (including inactive)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Admin products list' } },
      },
      post: {
        tags: ['Admin - Products'],
        summary: 'Create Book or Shop Product',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ProductRequest' } } },
        },
        responses: { 201: { description: 'Product created' } },
      },
    },
    '/admin/products/{id}': {
      get: {
        tags: ['Admin - Products'],
        summary: 'Get product by ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Product fetched' } },
      },
      patch: {
        tags: ['Admin - Products'],
        summary: 'Update product',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ProductRequest' } } },
        },
        responses: { 200: { description: 'Product updated' } },
      },
      delete: {
        tags: ['Admin - Products'],
        summary: 'Delete product',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Product deleted' } },
      },
    },
    '/admin/products/{id}/stock': {
      patch: {
        tags: ['Admin - Products'],
        summary: 'Quick update product or variant stock',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['stock'],
                properties: { stock: { type: 'integer', example: 30 }, variantId: { type: 'string' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Stock updated' } },
      },
    },
    '/admin/orders': {
      get: {
        tags: ['Admin - Orders'],
        summary: 'List all orders with search & filters',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'orderStatus', in: 'query', schema: { type: 'string' } },
          { name: 'paymentStatus', in: 'query', schema: { type: 'string' } },
          { name: 'paymentMethod', in: 'query', schema: { type: 'string' } },
          { name: 'deliveryZone', in: 'query', schema: { type: 'string' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Orders fetched' } },
      },
    },
    '/admin/orders/{id}': {
      get: {
        tags: ['Admin - Orders'],
        summary: 'Get order details',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Order detail' } },
      },
    },
    '/admin/orders/{id}/status': {
      patch: {
        tags: ['Admin - Orders'],
        summary: 'Update order status (restores stock automatically if cancelled)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['orderStatus'],
                properties: {
                  orderStatus: {
                    type: 'string',
                    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
                  },
                  note: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Order status updated' } },
      },
    },
    '/admin/orders/{id}/payment': {
      patch: {
        tags: ['Admin - Orders'],
        summary: 'Verify or update manual bKash/Nagad/Rocket/COD payment status',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['paymentStatus'],
                properties: {
                  paymentStatus: {
                    type: 'string',
                    enum: ['pending', 'submitted', 'verified', 'failed', 'refunded'],
                  },
                  note: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Payment status updated' } },
      },
    },
    '/admin/orders/{id}/invoice': {
      get: {
        tags: ['Admin - Orders'],
        summary: 'Generate printable invoice data for an order',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Invoice data generated' } },
      },
    },
    '/admin/users': {
      get: {
        tags: ['Admin - Management'],
        summary: 'List registered customers',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Users fetched' } },
      },
    },
    '/admin/users/{id}/block': {
      patch: {
        tags: ['Admin - Management'],
        summary: 'Block or unblock a customer',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'User block status updated' } },
      },
    },
    '/admin/coupons': {
      get: {
        tags: ['Admin - Management'],
        summary: 'List all coupons',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Coupons fetched' } },
      },
      post: {
        tags: ['Admin - Management'],
        summary: 'Create coupon',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Coupon created' } },
      },
    },
    '/admin/coupons/{id}': {
      patch: {
        tags: ['Admin - Management'],
        summary: 'Update coupon',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Coupon updated' } },
      },
      delete: {
        tags: ['Admin - Management'],
        summary: 'Delete coupon',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Coupon deleted' } },
      },
    },
    '/admin/reviews': {
      get: {
        tags: ['Admin - Management'],
        summary: 'List all product reviews',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Reviews fetched' } },
      },
    },
    '/admin/reviews/{id}': {
      patch: {
        tags: ['Admin - Management'],
        summary: 'Approve or hide review',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Review updated' } },
      },
      delete: {
        tags: ['Admin - Management'],
        summary: 'Delete review',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Review deleted' } },
      },
    },
    '/admin/banners': {
      get: {
        tags: ['Admin - Management'],
        summary: 'List all banners',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Banners fetched' } },
      },
      post: {
        tags: ['Admin - Management'],
        summary: 'Create banner',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Banner created' } },
      },
    },
    '/admin/banners/{id}': {
      patch: {
        tags: ['Admin - Management'],
        summary: 'Update banner',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Banner updated' } },
      },
      delete: {
        tags: ['Admin - Management'],
        summary: 'Delete banner',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Banner deleted' } },
      },
    },
    '/admin/settings': {
      patch: {
        tags: ['Admin - Management'],
        summary: 'Update shop contact info, delivery charges & manual payment numbers',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Settings updated' } },
      },
    },
  },
};
