# Cake House Frontend

A modern and responsive cake shop frontend built with React, TypeScript, Vite, Redux Toolkit, SCSS Modules, and multilingual support.

Cake House is an e-commerce style bakery application where users can browse cakes, filter products, view product details, manage wishlist and cart items, complete checkout, and track orders through their account.

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [AI-Powered Search](#ai-powered-search)
- [Admin Dashboard and Dynamic Pricing](#admin-dashboard-and-dynamic-pricing)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Pages and Routes](#pages-and-routes)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [State Management](#state-management)
- [API Integration](#api-integration)
- [Internationalization](#internationalization)
- [Styling System](#styling-system)
- [Testing and Validation](#testing-and-validation)
- [Repository and Notes](#repository-and-notes)
- [Author](#author)

## Overview

Cake House is a frontend application for a cake shop platform. The project focuses on a clean shopping experience, responsive layouts, reusable components, and real API integration.

The application includes a multilingual interface and supports product data returned from the backend according to the selected language.

## Screenshots


### Desktop Views

#### Home Page

<img src="./screenshots/home-desktop.png" alt="Cake House home page desktop" width="900" />

#### Shop Page

<img src="./screenshots/shop-desktop.png" alt="Cake House shop page desktop" width="900" />

#### Product Detail Page

<img src="./screenshots/product-detail-desktop.png" alt="Cake House product detail page desktop" width="900" />

#### Contact Page

<img src="./screenshots/contact-desktop.png" alt="Cake House contact page desktop" width="900" />

#### Account Page

<img src="./screenshots/account-desktop.png" alt="Cake House account page desktop" width="900" />

### Admin Panel

#### Dashboard Overview

<img src="./screenshots/admin-dashboard-overview.webp" alt="Cake House admin dashboard with sales, revenue and orders" width="900" />

#### Sales Analytics

<img src="./screenshots/admin-sales-analytics.webp" alt="Admin sales analytics chart with revenue and orders" width="900" />

#### Dynamic Pricing Suggestions

<img src="./screenshots/admin-dynamic-pricing.webp" alt="Admin dynamic pricing suggestions with prices, stock and sales" width="900" />

### Mobile Responsive Views

<p>
  <img src="./screenshots/home-mobile.png" alt="Cake House home page mobile" width="260" />
  <img src="./screenshots/shop-mobile.png" alt="Cake House shop page mobile" width="260" />
  <img src="./screenshots/product-detail-mobile.png" alt="Cake House product detail page mobile" width="260" />
</p>

<p>
  <img src="./screenshots/wishlist-mobile.png" alt="Cake House wishlist page mobile" width="260" />
</p>

## Features

### Storefront

- Responsive home page
- Main hero slider
- Category section
- Trendy products section
- Spring collection section
- Limited edition products slider
- Footer with useful page links

### Shop

- Product listing page
- Product search
- Category filters
- Flavor filters
- Dietary option filters
- Size filters
- Price range filter
- Sorting options
- Pagination
- Empty state handling
- Responsive filter drawer for smaller screens

### Product Detail

- Product image slider
- Product information section
- Price and discount display
- Size selection
- Quantity selection
- Add to cart
- Add/remove wishlist
- Product reviews
- Related products slider
- Error handling for missing products

### Cart and Checkout

- Header cart drawer
- Full cart page
- Quantity increase/decrease
- Remove cart item
- Cart totals
- Checkout steps
- Billing form validation
- Payment method selection
- Order creation
- Confirmation page
- Order details summary

### Account

- Register page
- Login page
- Lost password page
- Account details page
- Wishlist page
- Orders page
- Active account sidebar links

### Localization

- English language support
- Azerbaijani language support
- Polish language support
- Localized routes
- Translated static UI text
- Backend-driven translated product content

## AI-Powered Search

The Cake House platform integrates a multilingual FastAPI search backend built with **PostgreSQL**, **pgvector**, and **SentenceTransformers**.

| Search mode | How it works |
| --- | --- |
| **Hybrid (default)** | Combines keyword matches and semantic candidates using Reciprocal Rank Fusion (RRF). |
| **AI Semantic** | Uses multilingual text embeddings and cosine similarity to retrieve products by meaning. |
| **Keyword** | Matches product names, descriptions, categories, flavors, and tags. Used as a component of hybrid retrieval. |

- A single shop search input with an optional **Hybrid / AI Semantic** mode selector.
- Product search in **English, Azerbaijani, and Polish**.
- Multilingual product titles, descriptions, categories, and flavors.
- Rule-based query normalization for selected language variants.
- Embedding-based **related-product recommendations** on product pages.

The multilingual embedding model is `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2`. The backend stores product vectors in pgvector and uses **RRF** to merge the lexical and semantic result rankings.

## Admin Dashboard and Dynamic Pricing

The administrator interface provides an overview of store activity and pricing suggestions:

- **Sales and orders:** total revenue, revenue for the last 30 days, total orders, completed and pending orders, and units sold.
- **Sales analytics:** interactive **7-day / 30-day** charts with **Revenue / Orders** switching.
- **Product insights:** catalog and stock indicators, including sales performance.
- **Dynamic pricing suggestions:** current price, suggested price, discount, stock, units sold over 30 days, and an explanation of the suggestion.
- **Protected admin endpoints:** administrator-only access through backend authentication and authorization.

Dynamic pricing is a **suggestion system**: it does not automatically overwrite the product's selling price.

## Tech Stack

| Technology | Purpose |
| --- | --- |
| React | UI development |
| TypeScript | Type safety |
| Vite | Development and build tool |
| Redux Toolkit | Global state management |
| React Redux | React bindings for Redux |
| React Router DOM | Client-side routing |
| Axios | API requests |
| SCSS Modules | Component-level styling |
| react-i18next | Internationalization |
| Swiper | Sliders and carousels |
| Leaflet / React Leaflet | Contact map |
| Lucide React | Icons |
| ESLint | Code linting |
| FastAPI (backend) | Product, account, ordering, analytics and AI endpoints |
| PostgreSQL + pgvector (backend) | Product persistence and vector similarity search |
| SentenceTransformers (backend) | Multilingual sentence embeddings |

## Project Structure

| Location | Responsibility |
| --- | --- |
| `src/api` | Typed requests, language parameters and authentication |
| `src/features/catalog` | URL state, search validation, filtering and cancellation of stale requests |
| `src/features/cart` | Cart lines, shared product stock and price totals in cents |
| `src/store` | Redux slices and asynchronous operations |
| `src/components`, `src/hooks` | Shared components and UI behaviour |
| `src/pages`, `src/routes` | Lazy-loaded screens, page sections and localized navigation |
| `src/i18n` | English, Azerbaijani and Polish resources |
| `src/assets`, `src/styles` | Original images, ClashGrotesk fonts and shared SCSS |
| `src/helpers`, `src/types` | Reusable validators, storage, formatting and contracts |
| `tests`, `scripts` | Regression tests and locale consistency checks |

## Pages and Routes

| Page | Route |
| --- | --- |
| Home | `/` |
| Shop | `/products` |
| Product Detail | `/products/:id` |
| Cart | `/cart` |
| Checkout | `/checkout` |
| Confirmation | `/confirmation` |
| Contact | `/contact` |
| Login | `/auth/login` |
| Register | `/auth/register` |
| Lost Password | `/auth/lost-password` |
| Account Details | `/account/details` |
| Wishlist | `/account/wishlist` |
| Orders | `/account/orders` |
| Admin | `/admin` |
| Error | `/error` |

Admin dashboard and dynamic pricing are accessible through the administrator navigation and are protected by backend authorization.

Localized routes are also supported:

```text
/en/products
/az/products
/pl/products
```

## Getting Started

Use Node.js 24 LTS and npm 11. Start the companion FastAPI application first. See [BASLA.md](BASLA.md) for the combined Azerbaijani guide. In PowerShell, run these commands from the frontend directory.

```powershell
Copy-Item .env.example .env
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open [the storefront](http://127.0.0.1:5173/en/products). The API defaults to `http://127.0.0.1:8000`. Set `VITE_API_URL` before starting or building if the address changes. All Vite environment variables prefixed with `VITE_` are public. The backend must allow the exact origin in its CORS settings.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run Vite |
| `npm run lint` | Check the source using ESLint |
| `npm run locales` | Check translation keys and placeholders in three languages |
| `npm test` | Run the storefront regression tests with Node.js |
| `npm run build` | Type-check and create production assets |
| `npm run check` | Run lint, locale checks, tests and a production build |
| `npm run preview` | Serve the built assets locally. Allow the preview origin on the API first |

## State Management

Redux Toolkit is used for application state.

```text
store/
  authSlice.ts
  cartSlice.ts
  orderSlice.ts
  productSlice.ts
  wishlistSlice.ts
  store.ts
```

### Slices

| Slice | Responsibility |
| --- | --- |
| `authSlice` | Login, register, logout, current user state |
| `productSlice` | Home collections, details, reviews and related products |
| `wishlistSlice` | Wishlist logic for guest and authenticated users |
| `cartSlice` | Cart logic for guest and authenticated users |
| `orderSlice` | Order creation, last order, and order history |

Guest cart and wishlist data can be stored locally. Authenticated cart, wishlist, and orders are synchronized with the backend.

## API Integration

API requests are organized inside `src/api`.

```text
api/
  auth/
  cart/
  order/
  product/
  wishlist/
  admin/
```

Axios is configured in `src/api/index.ts`.

The API layer sends JSON requests to the configured backend, attaches authentication credentials for protected endpoints, and forwards the selected language for translated product data.

The backend and database must be running for API-dependent features to work. Keep credentials, tokens and machine-specific settings out of version control and public documentation.

Product requests send the selected language to the backend so product titles, categories, flavors, and descriptions can be returned in the correct language.

## Internationalization

The project uses `react-i18next`.

Translation files are located in:

```text
src/i18n/locales/en/translations.json
src/i18n/locales/az/translations.json
src/i18n/locales/pl/translations.json
```

Supported languages:

- English
- Azerbaijani
- Polish

The selected language is saved in `localStorage` and reflected in the route prefix.

Example localized paths:

```text
/en
/az/products
/pl/account/orders
```

## Styling System

The project uses SCSS Modules with shared utility files.

```text
src/styles/utils/_variables.module.scss
src/styles/utils/_maps.module.scss
src/styles/utils/_mixin.module.scss
```

These files include reusable values and helpers for:

- brand colors
- text colors
- shadows
- border radius values
- breakpoints
- typography
- layout containers
- flex helpers
- responsive mixins
- reusable button and UI patterns

Most page and component styles are colocated with their related component.

## Testing and Validation

Run `npm run check` after a clean install. The tests cover quick add, shared stock across sizes, VAT rounding, search length, mode and filter preservation, and billing validation. For an integration check, add one product from the shop, reload the cart and compare the quantity with the order summary. Change languages and sort an active search. The URL should retain the query and search mode.

The guest cart and wishlist use browser storage. Sign in before building an account order. Quick add selects the first available size. The product detail page allows an explicit size choice. A retry of an unchanged checkout in the same form uses the same request key.

The contact and lost-password screens demonstrate form validation. Email delivery and online payment processing are outside the current integration. Historical retrieval measurements and scripts for new measurements are in the backend project.

## Repository and Notes

- **Frontend repository:** [Cake-Shop-website](https://github.com/Nihad-memmedzade/Cake-Shop-website)
- **Screenshots:** images displayed above are referenced from the repository's `screenshots/` directory.
- **Backend:** the AI and commerce endpoints are provided by the associated FastAPI backend application; this repository primarily contains the frontend.
- **Security:** do not commit real credentials, API tokens, database passwords, or local configuration secrets.

## License

Copyright © 2026 Nihad Memmedzade. All rights reserved.

This project is shared for portfolio and educational review purposes only.
The source code, UI design, assets, and project structure may not be copied,
reused, modified, or redistributed without written permission.


## Author

Developed by Nihad Mammadzada.
