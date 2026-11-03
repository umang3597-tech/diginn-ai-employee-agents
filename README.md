# 🍽️ DIGINN - Dine Easy. Pay Effortlessly.

A modern restaurant discovery and booking platform built with Next.js 14, featuring immersive browsing experiences, real-time reservations, and a comprehensive Restaurant Management System (RMS).

![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=flat-square&logo=tailwind-css)
![React Query](https://img.shields.io/badge/React_Query-5.0-FF4154?style=flat-square&logo=react-query)

## ✨ Features

### 🔍 Customer-Facing Platform
- **Restaurant Discovery** - Browse restaurants by category (Solo, Couple, Family, Group, Corporate)
- **Location-Based Search** - Find nearby restaurants with geolocation support
- **Immersive 3D Experience** - Interactive hero section with Three.js/React Three Fiber
- **Smart Booking System** - Real-time table reservations with date/time selection
- **Live Events & Movies** - Discover dining experiences with live entertainment
- **Multi-language Support** - Internationalization with dynamic translations
- **Dark/Light Theme** - Seamless theme switching with system preference detection
- **Google OAuth** - Secure authentication with Google Sign-In

### 🏪 Restaurant Management System (RMS)
- **Dashboard** - Real-time analytics and order management
- **Menu Management** - Full CRUD operations with bulk upload (PDF/Excel)
- **Live Orders** - Real-time order tracking and status updates
- **Restaurant Settings** - Profile, photos, and operating hours management
- **Onboarding Flow** - Guided setup for new restaurant partners

## 🏗️ Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS |
| **State Management** | React Context + TanStack Query |
| **3D Graphics** | Three.js, React Three Fiber, Drei |
| **Animations** | Framer Motion |
| **HTTP Client** | Axios |
| **Authentication** | Google OAuth 2.0 |
| **UI Components** | Lucide Icons, React Icons, Sonner (toasts) |
| **Image Carousel** | Swiper.js |
| **Charts** | Recharts |
| **File Parsing** | XLSX (Excel), PDF |
| **Testing** | Vitest, Testing Library, JSDOM |
| **Analytics** | Vercel Analytics |
| **Database** | MongoDB (via backend API) |
| **Deployment** | Vercel |

## 📁 Project Structure

```
diginn_web/
├── app/                    # Next.js App Router pages
│   ├── checkout/           # Checkout flow
│   ├── explore/            # Restaurant exploration
│   ├── login/ & signup/    # Authentication pages
│   ├── nearby/             # Location-based search
│   ├── profile/            # User profile
│   ├── restaurants/        # Restaurant detail pages
│   │   └── [slug]/         # Dynamic restaurant routes
│   ├── rms/                # Restaurant Management System
│   │   ├── login/          # RMS authentication
│   │   ├── menu/           # Menu management
│   │   ├── orders/         # Order management
│   │   ├── onboarding/     # Restaurant onboarding
│   │   └── settings/       # Restaurant settings
│   ├── help/ & privacy/ & terms/  # Static pages
│   └── layout.tsx          # Root layout with providers
├── components/             # Reusable UI components
│   ├── booking/            # Booking-related components
│   ├── events/             # Event listing components
│   ├── explore/            # Exploration page components
│   ├── home/               # Homepage components (Hero, etc.)
│   ├── layout/             # Header, Footer
│   ├── providers/          # Context providers wrapper
│   ├── rms/                # RMS-specific components
│   └── ui/                 # Shared UI primitives
├── constants/              # Static data and translations
│   ├── categories.ts       # Dining categories
│   ├── sources.ts          # Data sources config
│   └── translations.ts     # i18n translations
├── context/                # React Context providers
│   ├── AuthContext.tsx     # Authentication state
│   ├── CartContext.tsx     # Shopping cart state
│   ├── LanguageContext.tsx # i18n/locale state
│   └── ThemeContext.tsx    # Dark/light theme state
├── hooks/                  # Custom React hooks
│   ├── useEvents.ts        # Events data fetching
│   ├── useFilters.ts       # Filter state management
│   ├── usePagination.ts    # Pagination logic
│   └── useRateLimit.ts     # Rate limiting utilities
├── lib/                    # Utility functions
│   ├── api.ts              # API client configuration
│   ├── parseMenuFile.ts    # PDF/Excel menu parsing
│   ├── parseValidationErrors.ts  # Error handling
│   └── utils.ts            # General utilities
├── services/               # API service layers
│   ├── bookingAPI.ts       # Booking endpoints
│   └── eventAPI.ts         # Events endpoints
├── types/                  # TypeScript type definitions
├── public/                 # Static assets
├── scripts/                # Utility scripts
└── __tests__/              # Test files
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.x or higher
- **npm** (or yarn/pnpm)
- **MongoDB** (for local backend development)

### Environment Setup

Create a `.env` file in the root directory:

```env
# API Configuration
NEXT_PUBLIC_API_URL="hosted backend url"

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
```

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/diginn_web.git
cd diginn_web

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run tests in watch mode |
| `npm run test:run` | Run tests once |

## 🐳 Docker Development (Optional)

For local development with MongoDB:

```bash
# Start API and MongoDB services
docker-compose up -d

# This starts:
# - API server on port 5000
# - MongoDB on port 27017
```

## 📱 Key Pages

| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Landing page with 3D hero |
| Explore | `/explore` | Browse all restaurants |
| Restaurant Detail | `/restaurants/[slug]` | Individual restaurant page |
| Nearby | `/nearby` | Location-based discovery |
| Profile | `/profile` | User account management |
| RMS Dashboard | `/rms` | Restaurant management home |
| RMS Orders | `/rms/orders` | Live order management |
| RMS Menu | `/rms/menu` | Menu item management |

## 🔐 Authentication

The app supports two authentication flows:

1. **Customer Auth** - Google OAuth for end users
2. **RMS Auth** - Separate login for restaurant owners/managers

Both use JWT tokens stored in context and managed through `AuthContext`.

## 🎨 Theming

The app supports dark and light themes with CSS custom properties:

- Theme state managed in `ThemeContext`
- Automatic system preference detection
- Smooth transitions between themes
- Glassmorphism UI effects

## 🌐 Internationalization

Multi-language support via `LanguageContext`:

- Translation keys in `constants/translations.ts`
- Language switching in the header
- Supports dynamic content translation

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:run -- --coverage
```

Tests use **Vitest** with **Testing Library** for component testing.

## 📊 Analytics

Vercel Analytics is integrated for:
- Page view tracking
- Web Vitals monitoring
- Performance insights

## 🚢 Deployment

The app is configured for **Vercel** deployment:

```bash
# Build and verify locally
npm run build

# Deploy via Vercel CLI
vercel --prod
```

### Environment Variables for Production

Configure these in your Vercel dashboard:
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software. All rights reserved.

---

<p align="center">
  Built with ❤️ by the DIGINN Team
</p>
