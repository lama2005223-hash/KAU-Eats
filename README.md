# KAU Eats

**Your campus. Your cravings.**

A bilingual campus dining discovery web application developed for CPIT-405 (Web Applications) at King Abdulaziz University.

## Live Demo

- Website: https://kau-eats.vercel.app/
- GitHub: https://github.com/lama2005223-hash/KAU-Eats
- Deployment: Vercel
- Project Budget: 0 SAR (Free-tier services)

## Project Overview

KAU Eats helps students and faculty discover food trucks, cafeterias, and cafes on the female campus of King Abdulaziz University.

The application provides a central platform for exploring dining locations, browsing menus, comparing prices, and receiving personalized recommendations.

KAU Eats is an independent student project and is not officially affiliated with King Abdulaziz University.

## Problem and Solution

### Problem

Students often spend time searching for food options, prices, menus, and dining locations across campus.

### Solution

KAU Eats addresses this problem through a searchable local dining and points-of-interest discovery guide that helps students make informed decisions and discover campus dining experiences.

## Features

### User Authentication

- User registration and login
- Secure password handling using Firebase Authentication
- Session management
- Logout
- User profile management
- Password reset
- Verified email change

### Security and Protected Routes

- Authentication-based route protection
- Automatic redirection for unauthenticated users
- Role-based access control
- Administrator-only dashboard
- Firebase Security Rules
- Protected user data

### Campus Dining Discovery

- Campus dining directory
- Food trucks, cafeterias, and cafes
- Real campus dining information
- Menus and product prices
- Location information
- Restaurant and menu images
- Building-based recommendations

### Search and Filtering

- Bilingual search
- Search autocomplete
- Recent searches
- Category filtering
- Building and zone filtering
- Sorting options
- Price comparison

### User Interaction

- Save favorite places and products
- Persistent favorites across sessions
- Ratings and reviews
- Submit suggestions and corrections
- View personal profile information

### Weather Integration

- Real-time weather information for Jeddah
- Weather-based food and drink recommendations
- API loading states
- API error handling
- Cached responses
- Graceful fallback behavior

### Administrator Dashboard

- Dashboard statistics
- Manage dining locations
- Manage menus and products
- Manage prices and availability
- Manage reviews
- Manage user suggestions
- View user information

### User Interface

- English and Arabic languages
- Right-to-left (RTL) support
- Light and dark modes
- Responsive layouts
- Loading indicators
- Form validation
- Error messages
- User feedback
- Accessible interface components

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| Vite | Development and build tooling |
| React Router | Routing and navigation |
| React Hooks | Component logic |
| Context API | State management |
| CSS3 | Styling and responsive design |
| Firebase Authentication | User authentication |
| Cloud Firestore | Database and persistence |
| Firebase Security Rules | Data protection |
| OpenWeatherMap API | External weather integration |
| Fetch API | HTTP requests |
| Leaflet | Interactive maps |
| OpenStreetMap | Map data |
| i18next | Internationalization |
| Vitest | Automated testing |
| ESLint | Code quality |
| Git | Version control |
| GitHub | Source code repository |
| Vercel | Deployment |

## Project Structure

```text
kau-eats/
├── api/
├── data/
├── docs/
├── functions/
├── public/
├── scripts/
├── src/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── hooks/
│   ├── i18n/
│   ├── locales/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── styles/
│   └── utils/
├── tests/
│   ├── rules/
│   └── unit/
├── .env.example
├── .gitignore
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── storage.rules
├── package.json
├── package-lock.json
├── vercel.json
├── vite.config.js
└── README.md
```

## Installation

### Prerequisites

- Node.js
- npm
- Git
- Firebase project
- OpenWeatherMap API key

Development was tested using Node.js 24.

### Step 1: Clone the Repository

```bash
git clone https://github.com/lama2005223-hash/KAU-Eats.git
cd KAU-Eats
```

Repository access is required because the repository is private.

### Step 2: Install Dependencies

```bash
npm ci
```

### Step 3: Configure Environment Variables

Create a `.env` file using `.env.example` and configure the Firebase and OpenWeatherMap credentials.

### Step 4: Run the Application

```bash
npm run dev
```

Open the application at:

http://localhost:5173/

On Windows PowerShell, use `npm.cmd` if npm scripts are blocked.

## Environment Variables

Create a `.env` file with the following variables:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_FUNCTIONS_REGION=us-central1
VITE_USE_FIREBASE_EMULATORS=false
OPENWEATHER_API_KEY=
```

The OpenWeatherMap API key is stored server-side and is not exposed in the frontend bundle.

Environment files and private service-account credentials are excluded from GitHub for security purposes.

## Usage Instructions

1. Open the KAU Eats website.
2. Browse available campus dining locations.
3. Search for restaurants or products.
4. Filter results by category, building, or zone.
5. View menus and prices.
6. Compare product prices.
7. Register or log in to your account.
8. Save favorite places and products.
9. Submit ratings, reviews, and suggestions.
10. View weather-based recommendations.
11. Manage your personal profile.

Authorized administrators can access the administrator dashboard to maintain campus dining information.

## External API Integration

KAU Eats integrates the OpenWeatherMap Current Weather API to provide weather information for Jeddah.

The application uses temperature-based recommendations to help users discover suitable food and drinks.

The API implementation includes:

- Server-side API requests
- API key protection
- Loading states
- Error handling
- Response caching
- Fallback behavior
- Data processing and display
- Weather-based product recommendations

The weather endpoint is implemented using a Vercel serverless function.

## Firebase Integration

Firebase Authentication and Cloud Firestore provide the application's backend services.

Firebase is used for:

- User authentication
- User profiles
- Dining locations
- Products and menus
- Favorites
- Reviews
- Suggestions
- User roles
- Data persistence

Firebase Security Rules restrict unauthorized access and modifications.

Administrator privileges are managed through Firebase Authentication custom claims.

## Testing Results

The completed core functional tests passed successfully.

| Test | Result |
|---|---|
| Unit Testing | 45/45 Passed |
| ESLint | Passed |
| Production Build | Passed |
| User Registration | Passed |
| User Login | Passed |
| User Logout | Passed |
| Session Management | Passed |
| Profile Management | Passed |
| Password Reset | Passed |
| Email Change | Passed |
| Protected Routes | Passed |
| Unauthorized User Redirection | Passed |
| Role-Based Access Control | Passed for tested user routes |
| Weather API Integration | Passed |
| API Error Handling | Passed |
| Search and Autocomplete | Passed |
| Filtering and Sorting | Passed |
| Price Comparison | Passed |
| Favorites | Passed |
| Data Persistence | Passed |
| Building Recommendations | Passed for tested building |
| Review Submission | Passed |
| Suggestion Submission | Passed |
| Desktop Layout | Passed in tested view |
| Mobile - iPhone 16 | Passed in tested view |
| Tablet - iPad Mini | Passed in tested view |
| Mobile Navigation | Passed |
| Live Deployment | Passed |
| Production User Flows | Passed |

The application was successfully deployed, and its core functionality was verified in the production environment.

Firebase Security Rules were also reviewed in the source code.

### Testing Commands

```bash
npm test
npm run lint
npm run build
```

For additional security rules testing:

```bash
npm run test:rules
```

## Screenshots

### Home Page

![Home Page](docs/screenshots/local-verification/01-home-en-desktop.jpg)

### Explore Page

![Explore Page](docs/screenshots/local-verification/02-explore-places-en.jpg)

### Place Details

![Place Details](docs/screenshots/local-verification/03-place-details-zed-en.jpg)

### Arabic Interface

![Arabic Interface](docs/screenshots/local-verification/04-place-details-kiaora-ar.jpg)

### Mobile Interface

![Mobile Interface](docs/screenshots/local-verification/05-home-ar-mobile.jpg)

### Tablet Interface

![Tablet Interface](docs/screenshots/local-verification/09-explore-foodtrucks-tablet.jpg)

## Deployment

KAU Eats is successfully deployed on Vercel.

Live Website:

https://kau-eats.vercel.app/

### Deployment Configuration

| Setting | Value |
|---|---|
| Hosting Platform | Vercel |
| Framework | Vite |
| Build Command | npm run build |
| Output Directory | dist |
| Production Branch | main |
| Database | Cloud Firestore |
| Authentication | Firebase Authentication |
| External API | OpenWeatherMap |
| Hosting Plan | Hobby |
| Firebase Plan | Spark |

The project uses free-tier services and does not require a paid subscription for its deployed core functionality.

## Innovation

KAU Eats combines several features into one campus dining discovery platform:

- Intelligent weather-based recommendations
- Building-based dining recommendations
- Bilingual product search
- Product price comparison
- Real campus dining information
- Personalized favorites
- Community reviews
- User suggestions and corrections

These features help students discover dining options, compare prices, and make informed decisions while saving time on campus.

## Code Quality

The project follows software development practices, including:

- Modular component structure
- Reusable React components
- Separation of concerns
- React Hooks and Context API
- Organized folder structure
- Clear naming conventions
- Error handling
- Form validation
- Lazy-loaded images
- API response caching
- Responsive styling
- Accessibility considerations
- Automated unit testing
- ESLint code validation

## Operational Scope

The deployed application uses free-tier services.

Optional Firebase Cloud Functions for popularity counters and in-app administrator role changes are not enabled in the current deployment.

Campus information can be updated by authorized administrators as needed.

Further testing can cover additional device widths, dependency audit findings, and comprehensive Firebase emulator-based security checks.

KAU Eats is a dining discovery guide and does not provide ordering, payments, or delivery services.

## Team Members

| Member | Responsibilities |
|---|---|
| Student 1 | Project setup, UI design, and Firebase configuration |
| Student 2 | Administrator dashboard and admin functionality testing |
| Student 3 | Campus data collection, menus, prices, and images |
| Student 4 | Weather API integration and user functionality testing |
| Student 5 | Final integration, testing, GitHub, and deployment |

## Course Requirements Checklist

- [x] React-based web application
- [x] React Router
- [x] CSS3 styling
- [x] React Hooks and Context API
- [x] User registration and login
- [x] Secure password handling
- [x] Session management
- [x] User profile management
- [x] Protected routes
- [x] Unauthorized user redirection
- [x] Role-based access control
- [x] External API integration
- [x] API error handling
- [x] Loading indicators
- [x] Data processing and display
- [x] Form validation
- [x] Search and filtering
- [x] Data persistence
- [x] Reusable components
- [x] Organized project structure
- [x] Responsive design implementation
- [x] Automated unit testing
- [x] Production build
- [x] GitHub repository
- [x] README documentation
- [x] Installation instructions
- [x] Usage instructions
- [x] Live deployed application

## Additional Documentation

- [Testing Documentation](docs/TESTING.md)
- [Course Requirements Mapping](docs/TRACEABILITY.md)
- [Demo Outline](docs/DEMO_OUTLINE.md)
- [Campus Data](data/kau-campus-data.json)

## Attribution

- Weather data: OpenWeatherMap
- Map data: OpenStreetMap
- Interactive maps: Leaflet
- Icons: Lucide
- Fonts: Google Fonts

## Academic Purpose

Developed for CPIT-405 — Web Applications at King Abdulaziz University.

KAU Eats is an independent educational project demonstrating React development, authentication, protected routes, external API integration, database management, responsive web design, and modern web application deployment.

---

**KAU Eats — Your campus. Your cravings.**