# 🏛️ FixMyCity — Real-Time Civic Issue Reporting Platform

**FixMyCity** is a modern, full-stack civic reporting web application that empowers citizens to report local infrastructure and public issues (e.g. potholes, broken streetlights, trash overflow, water leaks) with geolocation on interactive Leaflet maps, live image uploads, upvoting, and real-time Socket.IO updates. City administrators can track, verify, update issue progress, and view analytics in real-time.

---

## 🌟 Key Features

- **📍 Interactive Live Map**: Geospatial issue tagging powered by Leaflet.js and OpenStreetMap.
- **⚡ Real-Time Socket.IO Updates**: Instant live sync of issue creation, upvotes, status changes, and community comments.
- **🛡️ Role-Based Access Control**:
  - **Citizens**: Report issues with GPS location & photos, upvote, track report status, comment.
  - **City Admins**: Admin dashboard with status pipelines, severity assignment, status filtering, and resolution workflows.
- **📸 Image Uploads**: Multi-part photo uploads for issue evidence.
- **📊 Interactive Analytics**: Stats overview with issue counters and status metrics.
- **🚀 Production Deployment Ready**: Multi-target Vercel configuration for combined serverless backend and static SPA frontend.

---

## 📁 Repository Structure

```
FixMyCity/
├── frontend/             # React + Vite + Tailwind CSS + Leaflet.js Single Page App
│   ├── src/
│   │   ├── components/   # UI Components (MapView, AdminDashboard, AuthModal, etc.)
│   │   ├── context/      # React Context (AuthContext, SocketContext)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── backend/              # Node.js + Express + Socket.IO + MongoDB API Server
│   ├── config/           # Database configuration
│   ├── models/           # Mongoose Data Models (User, Issue)
│   ├── routes/           # Express API Routes (auth, issues, admin)
│   ├── middleware/       # JWT Auth & Multer File Upload Middleware
│   ├── uploads/          # Local photo uploads storage
│   ├── server.js         # API Server & Socket.IO initialization
│   └── package.json
├── vercel.json           # Unified Vercel serverless deployment config
└── README.md             # Project documentation
```

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Leaflet.js, React-Leaflet, TanStack Query (React Query), Socket.io-client, Lucide Icons
- **Backend**: Node.js, Express.js, Socket.IO, MongoDB & Mongoose, JWT (JSON Web Tokens), Multer, BcryptJS
- **Deployment**: Vercel (Unified Node.js API + Static Vite Build)

---

## ⚙️ Environment Variables Setup

### Backend Environment (`backend/.env`)
Create a `.env` file in `FixMyCity/backend/`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/fixmycity
JWT_SECRET=your_super_secret_jwt_key
ADMIN_EMAIL=admin@fixmycity.gov
ADMIN_PASSWORD=your_admin_password
CLIENT_URL=http://localhost:5173
NODE_ENV=production
```

### Frontend Environment (`frontend/.env`)
Create a `.env` file in `FixMyCity/frontend/`:
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

---

## 🚀 Running Locally

### 1. Backend API Server
```bash
cd backend
npm install
npm run dev
```
*(The server will start at `http://localhost:5000`)*

### 2. Frontend Web App
```bash
cd frontend
npm install
npm run dev
```
*(The Vite dev server will start at `http://localhost:5173`)*

---

## 🌐 Deploying to Vercel

This repository includes a pre-configured `vercel.json` at the root of `FixMyCity`:
```bash
# Push to GitHub repository named FixMyCity
git init
git add .
git commit -m "Initial commit of FixMyCity monorepo"
git branch -M main
git remote add origin https://github.com/<your-username>/FixMyCity.git
git push -u origin main
```
Import the repository into **Vercel** as a single project with root directory `./`.

---

## 📄 License

MIT License. Built for civic empowerment and cleaner cities!
