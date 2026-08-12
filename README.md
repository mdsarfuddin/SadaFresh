# SadaFresh — Freshness Redefined

> Farm-fresh vegetables, fruits, and daily essentials delivered to your door every morning.

[![React](https://img.shields.io/badge/React-18.3-61dafb?logo=react)](https://reactjs.org)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3-6db33f?logo=springboot)](https://spring.io/projects/spring-boot)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## Overview

SadaFresh is a full-stack grocery commerce platform serving **Salt Lake** and **New Town, Kolkata**. Customers place orders between 9:30 AM – 7:30 PM, pay via PhonePe QR, and receive farm-sourced groceries the following morning between 6:00 AM – 9:00 AM.

### Design Philosophy

The UI is built around **Organic Luxury + Digital Product Design** — premium minimalism, natural/fresh visual cues, editorial typography, and fluid responsive engineering. Every design decision prioritises:

1. **Clarity over decoration** — remove everything that doesn't serve the user
2. **Performance over animation** — transitions are purposeful, never decorative
3. **Mobile as a primary experience** — fluid layout from 320px to 3440px
4. **Accessibility** — semantic HTML, keyboard navigation, ARIA, reduced-motion support

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| React Router 6 | Client-side routing |
| Plus Jakarta Sans | Typography (Google Fonts, variable font) |
| CSS Custom Properties | Design token system |
| Plain CSS Modules | Component styling — no Tailwind, no CSS-in-JS |
| Axios | HTTP client with JWT interceptors |
| react-hot-toast | Toast notifications |
| react-icons (Feather) | Iconography |

### Backend
| Technology | Purpose |
|---|---|
| Spring Boot 3 | REST API |
| Spring Security + JWT | Authentication & authorisation |
| Spring Data JPA | ORM |
| MySQL | Primary database |
| Maven | Build tool |

---

## Project Structure

```
SadaFresh-main/
├── frontend/                    # React application
│   ├── public/
│   │   └── index.html           # Font preload, meta tags
│   └── src/
│       ├── api/                 # Axios API modules
│       │   ├── axios.js         # Base client + interceptors
│       │   ├── auth.js
│       │   ├── products.js
│       │   ├── orders.js
│       │   ├── user.js
│       │   └── admin.js
│       ├── components/
│       │   ├── layout/
│       │   │   ├── CustomerLayout.js / .css   # Navbar, banner, footer
│       │   │   └── AdminLayout.js / .css      # Collapsible sidebar
│       │   └── ui/
│       │       ├── ProductCard.js / .css      # Premium product card
│       │       ├── OrderStatusBadge.js
│       │       └── StarRating.js
│       ├── context/
│       │   ├── AuthContext.js   # JWT auth state
│       │   ├── CartContext.js   # localStorage cart
│       │   └── useOrderWindow.js # Order window timer hook
│       ├── pages/
│       │   ├── auth/            # Login, Register
│       │   ├── customer/        # Home, Shop, Product, Cart, Checkout, Orders, Profile, Feedback, Support
│       │   └── admin/           # Dashboard, Orders, Payments, Products, Customers, Feedback, Deliveries, Tickets
│       ├── App.js               # Routes
│       ├── index.css            # Design system — all CSS tokens
│       └── index.js
└── backend/                     # Spring Boot application
    ├── pom.xml
    └── src/main/
        ├── java/com/sadafresh/
        │   ├── config/          # Security, DataSeeder, GlobalExceptionHandler
        │   ├── controller/      # REST controllers
        │   ├── dto/             # Request/Response DTOs
        │   ├── model/           # JPA entities
        │   ├── repository/      # Spring Data repositories
        │   ├── security/        # JWT filter + util
        │   └── service/         # Business logic
        └── resources/
            ├── application.properties
            └── schema.sql
```

---

## Design System

All design tokens are defined as CSS custom properties in `src/index.css`.

### Color Palette
```css
--color-primary-700: #165c41  /* Deep natural green */
--color-accent-400:  #84cc6b  /* Fresh lime */
--color-bg:          #faf9f7  /* Warm off-white */
--color-surface:     #ffffff  /* Clean white */
--color-text:        #1c1c1e  /* Charcoal */
--color-text-3:      #6e6e73  /* Muted grey */
```

### Typography Scale (fluid)
```css
--text-xs:      clamp(0.6875rem, 0.65rem + 0.19vw, 0.75rem)
--text-base:    clamp(0.9375rem, 0.9rem + 0.19vw, 1rem)
--text-display: clamp(2.75rem, 1.5rem + 6.25vw, 6rem)
```

### Spacing (fluid sections)
```css
--space-section: clamp(3.5rem, 3rem + 2.5vw, 6rem)
```

### Motion
```css
--duration-micro:      100ms  /* Hover, focus */
--duration-standard:   240ms  /* Cards, drawers */
--duration-expressive: 600ms  /* Hero, page transitions */
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1)
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- Java 17+
- MySQL 8+
- Maven 3.8+

### Backend Setup

```bash
# 1. Configure database
# Edit backend/src/main/resources/application.properties
spring.datasource.url=jdbc:mysql://localhost:3306/sadafresh
spring.datasource.username=YOUR_DB_USER
spring.datasource.password=YOUR_DB_PASSWORD

# 2. Build and run
cd SadaFresh-main/backend
mvn spring-boot:run
# API available at http://localhost:8080
```

### Frontend Setup

```bash
cd SadaFresh-main/frontend
npm install
npm start
# App available at http://localhost:3000
```

The frontend proxies `/api` requests to the backend at `localhost:8080` via `package.json`.

### Production Build

```bash
cd SadaFresh-main/frontend
npm run build
# Output in frontend/build/
```

---

## Key Features

### Customer Experience
- **Premium Homepage** — editorial hero, category grid, featured products, farm-to-table story, payment guide
- **Shop** — search with debounce, category sidebar filter, skeleton loaders
- **Product Detail** — large imagery, freshness indicators, instant cart controls
- **Smart Cart** — localStorage persistence, quantity controls, minimum order validation
- **Checkout** — progressive 3-step flow, delivery area selection, order notes
- **Order Tracking** — real-time status timeline (Pending → Delivered)
- **PhonePe Payment** — UTR submission, admin verification workflow
- **Profile, Feedback, Support** — full account management

### Admin Panel
- **Dashboard** — revenue, order stats, quick actions
- **Orders** — status filter tabs, one-click status progression
- **Payments** — pending payment verification with verify/reject
- **Products** — CRUD with daily price updates
- **Customers** — search, activate/deactivate
- **Feedback** — view and reply to customer reviews
- **Deliveries** — assign delivery persons to confirmed orders
- **Support Tickets** — status management, admin notes

### Business Logic
- Order window: **9:30 AM – 7:30 PM**
- Orders auto-lock at **7:30 PM**
- Payment deadline: **7:45 PM** via PhonePe QR
- Delivery: **6:00 – 9:00 AM** next morning
- Minimum order: **₹100**
- Service areas: Salt Lake & New Town, Kolkata

---

## Responsive Breakpoints

The layout uses fluid CSS (`clamp()`, CSS Grid `auto-fill`, container queries) rather than fixed breakpoints. Tested at:

`320px · 375px · 390px · 414px · 768px · 1024px · 1280px · 1440px · 1920px · 2560px`

---

## Accessibility

- Semantic HTML (`<nav>`, `<main>`, `<aside>`, `<header>`, `<footer>`)
- Keyboard-navigable interactive elements
- `aria-label`, `aria-live`, `aria-expanded`, `aria-current` attributes
- Focus-visible outlines on all interactive elements
- `prefers-reduced-motion` respected
- Touch targets ≥ 44×44px
- Sufficient contrast ratios throughout

---

## Dark Mode

Dark mode is supported via `@media (prefers-color-scheme: dark)` with layered dark surfaces and adjusted contrast — not a simple color inversion.

---

## License

MIT — free for personal and commercial use.

---

*Built with care for Kolkata families.*
