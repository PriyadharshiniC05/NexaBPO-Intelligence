# 🚀 NexaBPO — Intelligent Operations Platform

Full-stack BPO management system with AI-powered analytics, anomaly detection, chatbot, workload forecasting, and auto ticket routing.

## 🏗️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18 + Vite + Tailwind CSS      |
| Backend    | Python FastAPI                      |
| Database   | MySQL 8.0                           |
| AI/ML      | scikit-learn, NLTK, pandas, numpy   |
| Auth       | JWT (JSON Web Tokens)               |

---

## 📁 Project Structure

```
nexabpo/
├── backend/
│   ├── app/
│   │   ├── routes/          # API route handlers
│   │   ├── models/          # SQLAlchemy ORM models
│   │   ├── controllers/     # Business logic
│   │   ├── services/        # Reusable services
│   │   └── ai/              # AI/ML modules
│   ├── migrations/          # DB migration scripts
│   ├── main.py              # FastAPI entry point
│   ├── config.py            # App configuration
│   ├── database.py          # DB connection
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page-level components
│   │   ├── hooks/           # Custom React hooks
│   │   └── utils/           # API client, helpers
│   ├── package.json
│   └── vite.config.js
└── docs/
    └── api.md               # API documentation
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+
- MySQL 8.0+

---

### 1. MySQL Database Setup

```sql
-- Run in MySQL shell
CREATE DATABASE nexabpo;
CREATE USER 'nexauser'@'localhost' IDENTIFIED BY 'nexapass123';
GRANT ALL PRIVILEGES ON nexabpo.* TO 'nexauser'@'localhost';
FLUSH PRIVILEGES;
```

---

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and edit environment variables
cp .env.example .env
# Edit .env with your MySQL credentials

# Run database migrations (creates all tables)
python migrations/init_db.py

# Seed sample data (optional but recommended)
python migrations/seed_data.py

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000
API Docs (Swagger): http://localhost:8000/docs

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at: http://localhost:5173

---

### 4. Default Login

| Role       | Email                  | Password   |
|------------|------------------------|------------|
| Admin      | admin@nexabpo.com      | admin123   |
| Supervisor | supervisor@nexabpo.com | super123   |
| Agent      | agent@nexabpo.com      | agent123   |

---

## 🔌 API Endpoints Summary

| Module           | Endpoint                        | Method |
|------------------|---------------------------------|--------|
| Auth             | /api/auth/login                 | POST   |
| Auth             | /api/auth/me                    | GET    |
| Dashboard        | /api/dashboard/stats            | GET    |
| Agents           | /api/agents/                    | GET    |
| Agents           | /api/agents/{id}/performance    | GET    |
| Tickets          | /api/tickets/                   | GET    |
| Tickets          | /api/tickets/                   | POST   |
| Tickets          | /api/tickets/{id}/assign        | POST   |
| Analytics        | /api/analytics/productivity     | GET    |
| Analytics        | /api/analytics/satisfaction     | GET    |
| AI - Chatbot     | /api/ai/chat                    | POST   |
| AI - Forecast    | /api/ai/forecast                | GET    |
| AI - Anomalies   | /api/ai/anomalies               | GET    |
| AI - Routing     | /api/ai/route-ticket            | POST   |

Full docs: http://localhost:8000/docs
