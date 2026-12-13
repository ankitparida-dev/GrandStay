# GrandStay – Hotel & Event Booking Platform

![MERN Stack](https://img.shields.io/badge/Stack-MERN-blue)
![JWT](https://img.shields.io/badge/Auth-JWT%20%7C%20OAuth2-green)
![Socket.IO](https://img.shields.io/badge/RealTime-Socket.IO-black)
![Razorpay](https://img.shields.io/badge/Payments-Razorpay-blue)
![Deploy](https://img.shields.io/badge/Deploy-Render%20%7C%20Vercel-orange)

**GrandStay** is a production-ready, full-stack MERN application built to solve a critical real-world problem: **the double-booking race condition**. Unlike basic CRUD tutorials, this platform handles concurrent bookings using a custom Availability Engine with MongoDB TTL indexes, secure payment processing, and real-time WebSocket communication.

## 🎯 The Engineering Challenge

> *"Two users attempt to book the last available room at the exact same millisecond. How do you prevent both from being charged while only one gets the room?"*

GrandStay solves this using a **Two-Step Temporary Hold Strategy**:
1. **The Lock:** When a user clicks "Book," a `held` booking is created with a **MongoDB TTL index** (`holdExpiresAt: +10 mins`).
2. **The Guard:** The Availability Engine uses `$lt`/`$gt` date-overlap queries to block concurrent bookings.
3. **The TTL Magic:** If the user abandons checkout, MongoDB automatically deletes the hold, freeing the room—**no cron jobs required**.

## 🚀 Core Features

### 🔒 Backend & Architecture
- **Clean Architecture:** Modular Express routing (`controllers`, `routes`, `models`, `middleware`) following the MVC pattern.
- **Database Design:** MongoDB Atlas with **Mongoose**. Implements `.populate()` for relational data, **Aggregation Pipelines** (`$match`, `$group`) for analytics, and **Compound Indexes** for performance.
- **Node.js Core Modules:** Utilizes `fs` (logging), `crypto` (ticket generation), and `readline` (interactive Admin CLI).
- **Production Logging:** **Winston** and **Morgan** generate structured JSON logs to `app.log` for observability. Includes a `/api/health` endpoint for load balancers.
- **Rate Limiting:** Protects authentication routes from brute-force attacks.

### 🛡️ Security
- **JWT Authentication:** Stateless session management using JSON Web Tokens.
- **Password Hashing:** All passwords are hashed with `bcrypt.js` (salt rounds).
- **Google OAuth 2.0:** Third-party social login with auto-registration on the backend.
- **RBAC:** Custom `adminMiddleware` protects sensitive routes. The Admin link is hidden from the UI for non-admins.

### 💳 Payments & Business Logic
- **Razorpay Integration:** Complete checkout flow with backend **HMAC SHA256 signature verification** (preventing payment forgery) and USD-to-INR currency conversion.
- **Dynamic Pricing:** Server-side calculation applies a 20% weekend surcharge.
- **Verified Reviews:** A user can only review a hotel if they have a `confirmed` booking with a `checkOut` date in the past.
- **iCal Export:** Generates `.ics` files for users to sync bookings to Google Calendar.
- **Event Ticketing:** Unique ticket codes generated via Node's `crypto` module.

### 🎨 Frontend & UI/UX
- **Premium UI:** Custom **Dark Navy & Gold** theme built with Tailwind CSS, matching the brand logo.
- **Real-Time Analytics:** **Recharts** visualizes Admin revenue (Bar Chart) and User spending (Donut Chart).
- **Interactive Map:** **Leaflet.js** + CARTO Dark Matter tiles plot all hotels globally.
- **Real-Time Notifications:** **Socket.IO** pushes live booking alerts to the Admin Dashboard without a page refresh.
- **State Management:** React Context API manages authentication state globally.

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, React Router, Context API, Axios |
| **Backend** | Node.js, Express.js, Socket.IO, Multer |
| **Database** | MongoDB Atlas, Mongoose ODM (TTL & Compound Indexes) |
| **Auth** | JWT, bcrypt.js, Google OAuth 2.0 |
| **Payments** | Razorpay |
| **Data Viz** | Recharts, Leaflet.js, CARTO |
| **DevOps** | Winston, Morgan, Postman, Git |

## 📂 Project Structure

```text
GrandStay/
├── client/                 # React SPA
│   ├── src/
│   │   ├── components/     # Navbar, Toast, MapView, HotelCard
│   │   ├── context/        # AuthContext (JWT storage)
│   │   └── pages/          # Home, Hotels, Admin, Auth, MyBookings
│   └── vercel.json         # Rewrite rules for React Router
│
└── server/                 # Express API
    ├── controllers/        # Logic for bookings, auth, admin, events
    ├── middleware/         # authMiddleware, adminMiddleware, upload
    ├── models/             # User, Hotel, Booking, Event, Ticket, Review
    ├── routes/             # Modular API route handlers
    ├── scripts/            # Seeders & API fetch scripts
    ├── utils/              # Winston Logger, CLI
    └── server.js           # App entry point + Socket.IO setup