# 🛒 Smart Grocery App

> A full-stack web application to manage your grocery shopping, pantry expiry tracking, budget monitoring and price comparison across stores.

---

## 📋 Vision Document

### Project Name & Overview
**Smart Grocery App** is a comprehensive household grocery management system that helps individuals and families reduce food waste, stay within budget, and make smarter shopping decisions. It brings together four core tools — a smart shopping list, a pantry expiry tracker, a monthly budget tracker, and a multi-store price comparison engine — into one clean, easy-to-use web interface.

### Problem it Solves
Most households face recurring problems:
- Buying items already at home (no visibility into pantry)
- Food going bad because expiry dates are not tracked
- Overspending on groceries with no budget control
- Paying more than needed because prices aren't compared across stores

Smart Grocery App solves all four of these with a single, integrated platform.

### Target Users (Personas)
| Persona | Description |
|--------|-------------|
| 🏠 Home Manager | Manages a family household, tracks monthly grocery budget strictly |
| 👩‍🎓 College Student | Lives alone, needs to avoid food waste on a tight budget |
| 👨‍💼 Working Professional | Shops weekly, wants quick list-making and price comparison |
| 👵 Senior Citizen | Needs simple interface to track what's in the fridge |

### Vision Statement
*"To be the go-to digital kitchen companion that helps every household shop smarter, waste less, and save more — one grocery trip at a time."*

### Key Features / Goals
- ✅ **Smart Shopping List** — Create lists with autocomplete suggestions based on past items and common groceries. Track estimated vs. actual spend per trip.
- ✅ **Expiry Date Tracker** — Add pantry items with expiry dates. Get colour-coded alerts: 🔴 Expired, 🟠 Expires ≤3 days, 🟡 Expires ≤7 days, 🟢 Good.
- ✅ **Budget Tracker** — Set a monthly grocery budget. Log expenses by category and store. Visual progress bar with overspend alerts.
- ✅ **Price Comparison** — Record item prices from different stores. Instantly see which store is cheapest and how much you save.

### Success Metrics
| Metric | Target |
|--------|--------|
| Pantry expiry alerts accuracy | 100% — based on system date comparison |
| Budget overspend detection | Alerts at 90% and 100% of budget |
| Price comparison speed | Results in < 1 second |
| Shopping list completion | Visual progress bar per list |

### Assumptions & Constraints
- Single user (no multi-user auth in v1)
- Prices are entered manually (no barcode scanning in v1)
- Currency is INR (₹)
- Requires Docker for local setup

---

## 👤 User Stories

See [GitHub Projects](../../projects) for all 25 user stories as Issues.

**Summary of all 25 stories:**

1. As a user, I want to create a new shopping list so I can plan my grocery trip.
2. As a user, I want to add items to my list with name, quantity and estimated price.
3. As a user, I want item name suggestions while typing so I can add items faster.
4. As a user, I want to mark items as purchased so I can track my progress.
5. As a user, I want to see my estimated total for the list so I can plan my spend.
6. As a user, I want to delete items from a list so I can correct mistakes.
7. As a user, I want to delete an entire shopping list I no longer need.
8. As a user, I want to view all my past shopping lists so I can refer back to them.
9. As a user, I want to categorize items (dairy, produce, etc.) so I can shop aisle-by-aisle.
10. As a user, I want to add notes to items (e.g., "buy organic") so I remember preferences.
11. As a user, I want to add items to my pantry with an expiry date so I can track freshness.
12. As a user, I want to see items expiring within 3 days highlighted in red so I use them first.
13. As a user, I want to see items expiring within 7 days highlighted in yellow as an early warning.
14. As a user, I want an alert on the dashboard for expired and near-expiry items.
15. As a user, I want to mark pantry items as consumed so they are removed from tracking.
16. As a user, I want to filter pantry items by expiry status (expired, critical, warning, all).
17. As a user, I want to set a monthly grocery budget so I can control my spending.
18. As a user, I want to log grocery expenses with a description and amount.
19. As a user, I want to see a progress bar showing how much of my budget I've spent.
20. As a user, I want to see spending broken down by category so I know where money goes.
21. As a user, I want an alert when I reach 90% of my monthly budget.
22. As a user, I want to view budget history for past months.
23. As a user, I want to record item prices at different stores so I can compare them later.
24. As a user, I want to search for an item and see prices from all stores side-by-side.
25. As a user, I want to see which store has the cheapest price per unit for an item.

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────┐
│                   Browser (React)                 │
│  Dashboard | ShoppingList | Pantry | Budget | Prices │
└────────────────────┬─────────────────────────────┘
                     │ HTTP/REST (axios)
┌────────────────────▼─────────────────────────────┐
│           Node.js + Express REST API              │
│  /api/shopping-list  /api/pantry  /api/budget     │
│  /api/prices         /api/suggestions             │
└────────────────────┬─────────────────────────────┘
                     │ Mongoose ODM
┌────────────────────▼─────────────────────────────┐
│                  MongoDB                          │
│  Collections: shoppinglists | pantryitems         │
│               budgets | priceentries              │
└───────────────────────────────────────────────────┘

All services run in Docker containers via docker-compose
```

**Architecture Style:** Client-Server with RESTful API (Layered Architecture)
- **Frontend:** React SPA (Single Page Application) with React Router
- **Backend:** Express.js REST API (MVC pattern)
- **Database:** MongoDB (Document store — flexible schema fits grocery data well)
- **Containerization:** Docker + docker-compose

---

## 🚀 Quick Start — Local Development

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- [Git](https://git-scm.com/) installed

### Run with Docker Compose (Recommended)
```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/smart-grocery-app.git
cd smart-grocery-app

# 2. Start all services (frontend + backend + MongoDB)
docker-compose up --build

# 3. Open in browser
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000/api/health
```

### Run without Docker (Development)
```bash
# Terminal 1 — Backend
cd backend
npm install
npm run dev   # runs on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm install
npm start     # runs on http://localhost:3000

# You also need MongoDB running locally:
# mongod --dbpath /data/db
```

### Run Tests
```bash
cd backend
npm test                    # unit + integration tests
npm run test:integration    # integration tests only
npm test -- --coverage      # with coverage report
```

---

## 🛠️ Local Development Tools

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 18.x LTS | JavaScript runtime |
| npm | 9.x | Package manager |
| React | 18.x | Frontend framework |
| Express | 4.x | Backend web framework |
| MongoDB | 7.x | Database |
| Mongoose | 8.x | MongoDB ODM |
| Docker Desktop | Latest | Containerization |
| Git | Latest | Version control |
| VS Code | Latest | Code editor (recommended) |

---

## 🌿 Branching Strategy (GitHub Flow)

We follow **GitHub Flow** — a lightweight, branch-based workflow:

```
main  ──────────────────────────────────────────── (always deployable)
         │                   │
         └── feature/shopping-list ──► PR ──► merge
                             │
                             └── feature/pantry-tracker ──► PR ──► merge
```

**Rules:**
1. `main` branch is always deployable
2. Every new feature or fix is developed on a **feature branch**
3. Feature branches are merged via **Pull Requests** with a short description
4. Branch names follow: `feature/<feature-name>`, `fix/<bug-name>`, `docs/<doc-name>`

**Branches created so far:**
- `main` — stable, production-ready code
- `feature/shopping-list` — shopping list + autocomplete
- `feature/pantry-tracker` — pantry and expiry tracking
- `feature/budget-tracker` — budget and expense logging
- `feature/price-comparison` — multi-store price comparison

---

## 📁 Folder Structure

```
smart-grocery-app/
├── backend/
│   ├── __tests__/
│   │   └── integration.test.js     # Integration & regression tests
│   ├── models/
│   │   ├── ShoppingList.js         # Shopping list + items schema
│   │   ├── PantryItem.js           # Pantry item + expiry schema
│   │   ├── Budget.js               # Monthly budget + expenses schema
│   │   └── PriceEntry.js           # Store price records schema
│   ├── routes/
│   │   ├── shoppingList.js         # CRUD for shopping lists & items
│   │   ├── pantry.js               # CRUD for pantry items + alerts
│   │   ├── budget.js               # Budget CRUD + expense logging
│   │   ├── prices.js               # Price entries + comparison
│   │   └── suggestions.js          # Smart autocomplete suggestions
│   ├── .env                        # Environment variables
│   ├── Dockerfile
│   ├── jest.config.json
│   ├── package.json
│   └── server.js                   # Express app entry point
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx       # Overview + alerts + quick stats
│   │   │   ├── ShoppingList.jsx    # Lists + items + autocomplete
│   │   │   ├── Pantry.jsx          # Pantry tracker + expiry alerts
│   │   │   ├── Budget.jsx          # Budget + expenses + charts
│   │   │   └── PriceComparison.jsx # Multi-store price comparison
│   │   ├── utils/
│   │   │   └── api.js              # Axios API service layer
│   │   ├── App.jsx                 # Router + sidebar layout
│   │   ├── index.css               # Global styles + CSS variables
│   │   └── index.js                # React entry point
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## 🔗 Links

- **GitHub Repository:** https://github.com/YOUR_USERNAME/smart-grocery-app
- **Live Demo:** http://localhost:3000 (local Docker)

---

## 📄 Software Design

### Main Design Choices
The app uses a **client-server layered architecture** with a React SPA frontend communicating with an Express REST API backed by MongoDB. The frontend is organized by feature (one page per major feature), while the backend uses a route-controller pattern for clear separation of concerns. MongoDB was chosen for its flexible document schema, which maps naturally to grocery items that may have different fields.

See `/design/` folder for architecture diagrams and UI wireframes.
