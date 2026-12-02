# Motobond Industries — Automotive Tape Inventory Management System

Full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application engineered for **Motobond Industries**, an industrial B2B supplier of 200+ adhesive tape SKUs serving Tier 1 and Tier 2 automotive manufacturers.

---

## Core Capabilities

### 1. Company Landing Page (`/`) & Tape Catalog (`/products`)
- Modern B2B industrial storefront featuring Motobond Industries overview, 8 specialized automotive tape categories, industries served, slitting/supply capabilities, and a MongoDB-backed B2B enquiry desk.
- Full SEO foundation: semantic headings, canonical URLs, Open Graph & Twitter Card metadata, JSON-LD `Organization` schema, `sitemap.xml`, `robots.txt`, Google Search Console verification meta tag, and Google Analytics 4 (`gtag`) hooks.

### 2. Employee Operations Portal (`/employee`) — Direct Access (No Login)
- **Inventory View**: Search 220+ tape products by name, SKU, or brand; filter by category or stock health; inspect available roll counts, total usable metres, and individual roll remaining lengths (`MB-R-00001`, etc.) with visual progress bars.
- **Add New Stock**: Select any active SKU, enter roll count, length per roll, vendor, purchase price, PO number, and rack location. Generates unique Roll IDs automatically and updates multi-vendor product sourcing.
- **Tape Cutting / Stock Reduction**: Select a product and an individual usable roll, enter cut length, preview real-time remaining metres (`e.g. 100 m − 35 m = 65 m`), strictly block cuts exceeding available roll length, retain partial rolls in available inventory, and log every cut transaction.
- **QC Damage Exclusion**: Mark damaged or unusable rolls so they are immediately excluded from available roll counts, total metres, and inventory valuation.
- **Stock History**: Filterable ledger of stock receipts, tape cuts, and QC adjustments with timestamps, roll codes, and before/after lengths.

### 3. Admin Portal (`/admin`) — Direct Access (No Login)
Includes all Employee inventory workflows plus:
- **Executive Dashboard**: Live KPIs for Total Active Products, Total Available Rolls, Total Inventory Length (metres), Total Inventory Value (₹), Low-Stock Alerts banner, Category Valuation breakdown, and Recent Stock Movements.
- **Product Management**: Add, edit, and activate/deactivate tape products (SKU, category, width, thickness, brand, standard roll length, purchase/selling prices, minimum stock level).
- **Vendor Management**: Add and edit qualified vendors, view distinct products sourced per vendor, and inspect full vendor-wise purchase history.
- **Low-Stock Alerts**: Automatic threshold monitoring with inline threshold editing and one-click restocking.

---

## Tech Stack

- **Frontend**: React 18, Vite 6, React Router 6, Tailwind CSS 3, Lucide Icons, Axios
- **Backend**: Node.js, Express 4, Helmet, Compression, Morgan, CORS
- **Database**: MongoDB with Mongoose 8 (includes automatic zero-config in-memory MongoDB fallback in local development when `MONGODB_URI` is unset, and full MongoDB Atlas support in production)

---

## Project Structure

```text
motobond-inventory-system/
├── client/                     # React + Vite + Tailwind frontend
│   ├── public/                 # robots.txt, sitemap.xml, favicon.svg, og-motobond.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/          # AdminDashboardPanel, ProductManagementPanel, VendorManagementPanel, LowStockAlertsPanel
│   │   │   ├── inventory/      # InventoryViewPanel, AddStockPanel, TapeCuttingPanel, StockHistoryPanel, SearchableProductSelect
│   │   │   ├── Navbar.jsx, Footer.jsx, SeoHead.jsx, Toast.jsx
│   │   ├── pages/              # LandingPage, ProductsPage, EmployeePortalPage, AdminPortalPage
│   │   └── services/api.js     # Axios REST client
│   └── vercel.json             # Vercel SPA rewrite configuration
├── server/                     # Express + Mongoose backend
│   ├── src/
│   │   ├── config/db.js        # MongoDB Atlas / local MongoDB connection
│   │   ├── controllers/        # Product, Inventory, Vendor, Dashboard, Enquiry controllers
│   │   ├── models/             # Product, Vendor, Roll, StockTransaction, Enquiry schemas
│   │   ├── routes/             # REST API routes
│   │   ├── seed/               # 224 tape products, 12 vendors, 632 rolls, 205 transactions
│   │   └── utils/              # Roll/Transaction ID generator & stock aggregator
└── render.yaml                 # Render single-service deployment blueprint
```

---

## Local Setup & Execution

### Prerequisites
- **Node.js** `>= 20.x` and **npm** `>= 10.x`
- **MongoDB Atlas** connection string (optional for local evaluation; if `MONGODB_URI` is not set, the server automatically starts a local in-memory MongoDB instance via `mongodb-memory-server` and auto-seeds 224 products).

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment (Optional for local dev, required for MongoDB Atlas)
Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` if connecting to Atlas:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/motobond_inventory?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
AUTO_SEED=true
```

### 3. Seed Sample Database Manually (Optional — auto-runs on empty DB)
```bash
npm run seed
```
Seeds **224 automotive tape products**, **12 vendors**, **632 individual rolls** (full, partially cut, depleted, and damaged examples), and **205 stock transactions**.

### 4. Run Development Servers
In two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend Vite Dev Server (http://localhost:5173)
npm run dev:client
```

### 5. Production Build & Single-Server Start
```bash
npm run build
npm start
```
The Express server serves the compiled `client/dist` SPA alongside all `/api/*` endpoints at `http://localhost:5000`.

---

## REST API Reference

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health & seeded SKU count |
| `GET` | `/api/dashboard` | Admin KPIs, low-stock items, category breakdown, recent movements |
| `GET` | `/api/products` | List/search/filter products with aggregated available rolls & metres |
| `GET` | `/api/products/:id` | Single product metadata + all individual roll records |
| `POST` | `/api/products` | Create a new tape product SKU |
| `PUT` | `/api/products/:id` | Update product details & minimum stock level |
| `PATCH` | `/api/products/:id/status` | Activate or deactivate a product |
| `GET` | `/api/inventory/rolls` | List rolls filtered by product, status, or usability |
| `POST` | `/api/inventory/receive` | Receive bulk rolls from a vendor and generate unique Roll IDs |
| `POST` | `/api/inventory/cut` | Cut exact metres from a specific roll with over-cut validation |
| `POST` | `/api/inventory/adjust` | Mark roll damaged/unusable (excluded from stock) or restore |
| `GET` | `/api/inventory/transactions` | Paginated stock movement history |
| `GET` | `/api/vendors` | List vendors with supply stats & spend totals |
| `GET` | `/api/vendors/:id` | Vendor profile, sourced products, and purchase history |
| `POST` | `/api/vendors` | Add a new vendor |
| `PUT` | `/api/vendors/:id` | Update vendor information |
| `POST` | `/api/enquiries` | Submit a B2B landing page enquiry |

---

## Deployment Guide (Render & Vercel)

### Option A: Single-Service Deployment on Render (Recommended)
1. Push this repository to GitHub.
2. In Render, select **New → Blueprint** (uses `render.yaml`) or **New Web Service**:
   - **Build Command**: `npm install --prefix server && npm install --prefix client && npm run build --prefix client`
   - **Start Command**: `npm start --prefix server`
3. Add Environment Variables on Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas URI>`
   - `AUTO_SEED=true`
   - `CLIENT_URL=*`
4. Deploy — Render serves both the React frontend and Express API from one URL.

### Option B: Split Deployment (Backend on Render + Frontend on Vercel)
1. Deploy `server/` on Render (Root Directory: `server`, Build: `npm install`, Start: `npm start`, Env: `MONGODB_URI`, `CLIENT_URL=https://<your-app>.vercel.app`, `AUTO_SEED=true`).
2. Deploy `client/` on Vercel (Root Directory: `client`, Framework: `Vite`, Env: `VITE_API_URL=https://<your-render-service>.onrender.com/api`). `client/vercel.json` handles SPA route rewrites automatically.
