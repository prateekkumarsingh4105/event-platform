# Event Platform — Full-Stack Event Management & Ticketing System

A production-deployed, full-stack event management web application built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma 8 ORM**, and **SQLite**. Organizers can create, publish, and manage events through an authenticated dashboard, while attendees can browse public event pages and register with real-time capacity enforcement and instant confirmation codes.

**Live Demo:** [https://event-platform-production-ee5e74eb.up.railway.app](https://event-platform-production-cc573254.up.railway.app/)  
**Source Code:** [https://github.com/prateekkumarsingh4105/event-platform](https://github.com/prateekkumarsingh4105/event-platform)

---

## Key Features

### Organizer Portal
* **Authentication & Session Management:** Secure organizer sign-up, login, and logout flows (`/signup`, `/login`, `/api/auth/*`).
* **Organizer Dashboard (`/dashboard`):** Centralized overview of created events, publication statuses, capacity metrics, and attendee registrations.
* **Event Creation (`/events/new`):** Create offline or online events with custom schedules, venues, contact details, categories, ticket categories, and maximum registration limits.

### Public Attendee Experience
* **Dynamic Public Event Pages (`/event/[slug]`):** Clean, shareable event landing pages displaying live seat availability, event metadata, and descriptions.
* **Real-Time Registration Engine (`/api/events/[slug]/register`):**
  * Validates required attendee fields and prevents duplicate email registrations per event.
  * Enforces event publication status (`published`) and real-time seat capacity limits.
  * Automatically resolves or provisions ticket categories and generates unique confirmation codes (`REG-XXXXXX`).

### Performance & Architecture
* **Next.js 16 App Router Optimization:** Configured with `cacheComponents` and `partialPrefetching` (Partial Prerendering) to serve static shells immediately while streaming dynamic seat counts and dashboard data.
* **Persistent Production Deployment:** Deployed on Railway with persistent volume support for SQLite data durability across redeployments.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16.5 (App Router, Turbopack, Partial Prerendering) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS |
| **ORM & Database** | Prisma 8 (`@prisma/orm-sqlite`) + SQLite |
| **Deployment** | Railway (GitHub CI/CD + Persistent Volume) |

---

## Project Structure

```text
event-platform/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts       # Organizer login endpoint
│   │   │   ├── logout/route.ts      # Session termination endpoint
│   │   │   ├── me/route.ts          # Active session inspection
│   │   │   └── signup/route.ts      # Organizer registration endpoint
│   │   └── events/
│   │       ├── route.ts             # Create & list events
│   │       └── [slug]/
│   │           └── register/route.ts # Public attendee registration & validation
│   ├── dashboard/page.tsx           # Organizer dashboard (Partial Prerendered)
│   ├── event/[slug]/page.tsx        # Public event & registration page
│   ├── events/new/page.tsx          # New event creation form
│   ├── login/page.tsx               # Organizer login UI
│   ├── signup/page.tsx              # Organizer signup UI
│   └── page.tsx                     # Application landing page
├── prisma/
│   └── db.ts                        # Prisma 8 SQLite client configuration
└── src/
    ├── components/                  # Reusable UI components (RegisterForm, LogoutButton)
    ├── lib/auth.ts                  # Authentication & session utilities
    └── types/event.ts               # Shared TypeScript interfaces
