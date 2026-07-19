# Event Horizon

A lightweight, mono-modular event booking system built to demonstrate **Role-Based Access Control (RBAC)** and **non-blocking asynchronous background processing** using Node.js 24, Express, and raw PostgreSQL.

---

## Core Architecture Decisions

* **Mono-Modular Layout:** Instead of scattering logic across abstract global `controllers/`, `models/`, and `views/` directories, this system groups files by their business domains (`auth`, `events`). If you're modifying an event rule, everything you need is inside the `events/` folder.
* **Zero-Dependency Background Tasks:** To satisfy assignment requirements without adding the infrastructure overhead of Celery, Redis, or RabbitMQ, background tasks (email alerts, change updates) utilize JavaScript's native asynchronous execution flow.
* **Header-Based Identity Injection:** To streamline testing workflows via automated scripts or API clients, authentication utilizes light, custom identity headers (`x-user-id` and `x-user-role`) rather than full cryptographic token exchanges.

---

##  Project Structure

```text
.
├── app/
│   ├── auth/                   # Identity & RBAC Module
│   │   ├── dependencies.js     # Role verification guards
│   │   └── routes.js           # User registration endpoints
│   ├── events/                 # Business Domain Module
│   │   ├── routes.js           # Event & Booking REST endpoints
│   │   ├── services.js         # Raw SQL database query layer
│   │   └── tasks.js            # Non-blocking log simulation engine
│   ├── config.js               # Environment variables extraction
│   ├── database.js             # Native pg Connection Pool orchestration
│   └── main.js                 # Application setup & runtime routing hooks
├── .env                        # Port and credential variables (Git ignored)
├── init_db.js                  # Relational schema build script
├── package.json                # Project dependencies and configurations
└── requirements.txt            # System blueprint logs

```

---

##  Rapid Local Provisioning

### 1. Database Setup

Ensure PostgreSQL is active on your host machine, drop into your system console, and spin up an isolated catalog:

```bash
sudo systemctl start postgresql
sudo -u postgres psql -c "CREATE DATABASE event_db;"

```

### 2. Configuration (`.env`)

Create a `.env` file at the root folder and drop your credentials inside (choose any free port to avoid conflicts):

```env
PORT=8000
DATABASE_URL=postgres://<username>:<password>@localhost:5432/event_db

```

### 3. Initialize & Launch

Install the required packages, execute the automated schema generation engine, and boot up the development server:

```bash
# Install node components
npm install

# Build out the database tables
node init_db.js

# Launch the hot-reloading server
npm run dev

```

The application server will spin up instantly at `http://localhost:8000`.

---

## Automated Testing Verification

This system utilizes **Node.js 24's native test runner engine** to complete full-suite integration tests without third-party frameworks like Jest.

While your dev server is active in one terminal pane, execute the test runner suite in another:

```bash
npm run test

```

### Expected Output Behavior

The test execution will report a clean sequence grid:

```text
> event_booking@1.0.0 test
> node --test app/events/routes.test.js

◇ injected env (2) from .env // tip: ⌘ custom filepath { path: '/custom/path/.env' }
▶ Event Booking System - Automated Integration Flow
  ✔ 1. Should register an Organizer account successfully (182.850477ms)
  ✔ 2. Should register a Customer account successfully (25.346274ms)
  ✔ 3. Should block customer from creating an event (RBAC Validation) (7.998111ms)
  ✔ 4. Should allow Organizer to create an event (13.491226ms)
  ✔ 5. Should allow Customer to book tables (Triggers Email Task Log) (19.625586ms)
  ✔ 6. Should allow Organizer to update event (Triggers Broadcast Update Task Log) (11.787826ms)
✔ Event Booking System - Automated Integration Flow (376.240998ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 10294.533628
```