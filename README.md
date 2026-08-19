# Susrutha Ayurvedic Hospital - Enterprise Backend API Engine

Enterprise Backend API for SUSRUTHA Ayurvedhik Hospital CMS built with Express, TypeScript, Mongoose, MongoDB, and Winston Logger.

---

## 🛠️ Local Development Setup

### 1. Environment Configuration
Create a `.env` file in the root directory:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/susrutha_db
JWT_SECRET=susrutha_super_secret_jwt_key_2026
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:3002
```

### 2. Install & Run
```bash
# Install dependencies
npm install

# Seed authentic production database
npm run seed

# Start API server in dev mode
npm run dev
```

Interactive Swagger API Documentation: `http://localhost:5000/api/v1/docs`

---

## 🚀 VPS Production Deployment Commands

### 👑 All-In-One Master Deployment Command (Pull + Build + Clear Cache + Restart All)
```bash
(cd /home/susrutha/htdocs/susrutha.flumenx.in/backend && git pull && npm run build) && (cd /home/susrutha/htdocs/susrutha.flumenx.in/admin && git pull && rm -rf .next && npm run build) && (cd /home/susrutha/htdocs/susrutha.flumenx.in/frontend && git pull && ([ -d "frontend" ] && cd frontend || true) && rm -rf .next && npm run build) && pm2 restart all --update-env && (systemctl reload nginx 2>/dev/null || service nginx reload 2>/dev/null || true)
```

---

### 📦 Individual Single Project Commands

#### 1. Backend API Only (`backend`)
```bash
cd /home/susrutha/htdocs/susrutha.flumenx.in/backend && git pull && npm run build && pm2 restart susrutha-backend
```

#### 2. Admin Panel Only (`admin`)
```bash
cd /home/susrutha/htdocs/susrutha.flumenx.in/admin && git pull && rm -rf .next && npm run build && pm2 restart susrutha-admin
```

#### 3. Web Frontend Only (`frontend`)
```bash
cd /home/susrutha/htdocs/susrutha.flumenx.in/frontend && git pull && ([ -d "frontend" ] && cd frontend || true) && rm -rf .next && npm run build && pm2 restart susrutha-frontend
```
