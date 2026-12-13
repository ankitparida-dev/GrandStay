# GrandStay

GrandStay is a hotel discovery and booking web application with a polished, responsive interface. Guests can explore stays, search by destination, create an account, and request a reservation. The project includes a React single-page application and an Express API.

## Features

- Browse featured stays and view hotel details.
- Search hotels by name or destination and filter by nightly price.
- Create an account and sign in.
- Submit a booking request for a selected hotel and dates.
- Navigate between Home, Hotels, Events, About, and Contact sections.
- Use the responsive navigation and search on mobile and desktop.
- View sample event listings and contact the event team by email.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Axios |
| Styling | Tailwind CSS 4 |
| Backend | Node.js, Express 5 |
| Data storage | Local JSON file (`server/data.json`) |

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

Clone the repository and install dependencies for both applications:

```bash
git clone <repository-url>
cd GrandStay

cd server
npm install

cd ../client
npm install
```

### Start the API

In one terminal:

```bash
cd server
npm run dev
```

The API starts at `http://localhost:5000`. The development server also provides an interactive admin CLI; type `help` in its terminal to see the available commands.

### Start the web app

In a second terminal:

```bash
cd client
npm run dev
```

Open the URL printed by Vite (by default, `http://localhost:5173`). The Vite development server proxies `/api` requests and Socket.IO connections to the API at `http://localhost:5000`.

#### Using two laptops

Run one shared API server so updates and live notifications use the same backend process:

1. On the host laptop, start the API and allow inbound connections to port `5000` on its firewall. Find its LAN IP address (for example, with `ipconfig` on Windows).
2. On the other laptop, create `client/.env.local` with the host laptop's address:

   ```env
   VITE_API_PROXY_TARGET=http://192.168.1.10:5000
   ```

   Replace the example address with the host laptop's actual LAN IP. Restart Vite after changing this file.
3. Run the frontend on both laptops. The second laptop can run only the frontend; both frontends will send API requests and Socket.IO connections to the host laptop's API.

Running a separate API server on each laptop will not provide cross-laptop live notifications because each Socket.IO server broadcasts only to clients connected to that same server.

## Available scripts

### Client (`client/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `client/dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

### Server (`server/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with Nodemon |
| `npm start` | Start the API with Node.js |

### Import hotels for other destinations

The hotel importer can fetch OpenStreetMap hotel listings for any city, then save them to MongoDB so they appear in the existing Hotels page. Configure `MONGO_URI` (or `MONGODB_URI`) in `server/.env`, then run from the `server` directory:

```bash
node fetchfreeHotels.js "London, United Kingdom" "Tokyo, Japan" "Mumbai, India"
```

You can also set a comma-separated `HOTEL_DESTINATIONS` value in `server/.env` and run `node fetchfreeHotels.js` with no arguments. If no destinations are supplied, it imports the default Indian cities. Search for cities or towns rather than whole countries. Existing listings are skipped on subsequent imports.

OpenStreetMap hotel listings and search are free and provide hotel directory data only—not room availability or rates. Prices attached to imported sample records are estimates for this demo and are not from OpenStreetMap.

### Free live hotel search

On the Hotels page, enter a city (for example, `Mumbai, India`) and choose **Find free live listings**. GrandStay geocodes the city with Nominatim and searches mapped hotels through Overpass. If Overpass is temporarily unavailable, it falls back to a bounded Nominatim search; fallback results may be incomplete and are labeled in the app. Repeated searches are cached for 15 minutes. OpenStreetMap's public services have usage limits, so this is not unlimited hosting.

Live OpenStreetMap results are directory listings, not bookable offers. Use the regular **Search** button to search saved GrandStay hotels with the existing booking flow.

## API overview

The API is available at `http://localhost:5000`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/hotels` | List available hotels |
| `GET` | `/api/hotels/live-search?destination=Mumbai%2C%20India` | Search free OpenStreetMap hotel listings by city |
| `GET` | `/api/hotels/:id` | Get a hotel by ID |
| `POST` | `/api/auth/register` | Register a user |
| `POST` | `/api/auth/login` | Sign in and receive an access token |
| `POST` | `/api/auth/logout` | Log out a user |
| `POST` | `/api/bookings` | Create a booking (requires an access token) |

The booking endpoint expects a JSON body containing `hotelId`, `checkIn`, and `checkOut`. Authenticated requests use the `Authorization: Bearer <token>` header.

## Project structure

```text
GrandStay/
├── client/                 # React and Vite frontend
│   └── src/
│       ├── components/     # Shared UI components
│       ├── context/        # Authentication state
│       └── pages/          # Home, hotels, details, auth, admin
└── server/                 # Express API
    ├── controllers/        # Request handlers
    ├── middleware/         # Authentication middleware
    ├── routes/             # API routes
    ├── utils/               # JSON storage and utilities
    └── data.json           # Local application data
```

## Data and deployment notes

The current backend stores hotel, user, and booking data in `server/data.json`. This file is intended for local development and demonstration; it is not a substitute for a production database. Back up or reset it carefully when working locally.

Before deploying for real users, replace file-based storage with a database, use a dedicated password-hashing algorithm such as Argon2 or bcrypt, secure and expire sessions, validate request data, and configure production CORS and secrets appropriately. Do not commit credentials or environment files.
