# 🎓 ExamMaster AI

A full-stack, AI-powered Study Planner with React, Node.js, MySQL and OpenAI GPT-4.

---

## ✨ Features

| Feature | Tech |
|---|---|
| 🔐 JWT Authentication | bcrypt + JWT |
| 🤖 AI Study Plan Generator | OpenAI GPT-4 |
| 📊 Dashboard + Charts | Chart.js |
| ✅ Task Manager | Full CRUD + XP |
| ⏱ Pomodoro Timer | Animated SVG ring |
| 📈 Performance Analytics | Radar + Line charts |
| 💬 AI Chatbot | GPT-4 with history |
| 🏆 Gamification | XP + Levels + Streaks |
| 📄 PDF Export | Browser print API |
| 🌙 Dark/Light Mode | CSS classes |

---

## 🛠️ Tech Stack

**Frontend:** React 18, Tailwind CSS, Chart.js, React Router v6, Axios  
**Backend:** Node.js, Express.js, Sequelize ORM  
**Database:** MySQL (XAMPP)  
**AI:** OpenAI GPT-4o-mini  
**Auth:** JWT + bcryptjs  

---

## ⚡ Quick Setup

### Prerequisites
- [Node.js](https://nodejs.org) v18+
- [XAMPP](https://apachefriends.org)
- [Visual Studio Code](https://code.visualstudio.com)
- OpenAI API key (optional — app works without AI features)

---

### Step 1 — Start XAMPP

1. Open **XAMPP Control Panel**
2. Click **Start** → **Apache**
3. Click **Start** → **MySQL**

---

### Step 2 — Create Database

**Option A — phpMyAdmin:**
1. Open `http://localhost/phpmyadmin`
2. Click **Import** tab
3. Choose file: `database/schema.sql`
4. Click **Go**

**Option B — MySQL CLI:**
```bash
mysql -u root -p < database/schema.sql
```

---

### Step 3 — Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASS=              # leave empty for XAMPP default
DB_NAME=exammaster_ai
JWT_SECRET=change_this_to_random_string
OPENAI_API_KEY=sk-...  # your OpenAI key
```

---

### Step 4 — Install Dependencies

```bash
# From project root
cd backend && npm install
cd ../frontend && npm install
```

---

### Step 5 — Run the Application

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# → http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
# → http://localhost:3000
```

Open `http://localhost:3000` in your browser.

---

## 📁 Project Structure

```
exammaster-ai/
│
├── backend/
│   ├── config/
│   │   └── database.js          # Sequelize connection
│   ├── controllers/
│   │   ├── authController.js    # Register, login, JWT
│   │   ├── taskController.js    # CRUD + XP
│   │   ├── aiController.js      # GPT-4 plan + chatbot
│   │   └── analyticsController.js # Pomodoro, tests, dashboard
│   ├── middleware/
│   │   └── auth.js              # JWT middleware
│   ├── models/
│   │   └── index.js             # Sequelize models
│   ├── routes/
│   │   ├── auth.js
│   │   ├── tasks.js
│   │   ├── ai.js
│   │   └── analytics.js
│   ├── server.js                # Entry point
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── layout/Layout.js # Sidebar navigation
│       │   └── ui/index.js      # Reusable components
│       ├── context/
│       │   ├── AuthContext.js   # JWT + user state
│       │   └── ToastContext.js  # Notifications
│       ├── pages/
│       │   ├── Login.js
│       │   ├── Register.js
│       │   ├── Dashboard.js
│       │   ├── Tasks.js
│       │   ├── Planner.js       # AI plan generator
│       │   ├── Pomodoro.js      # Focus timer
│       │   ├── Analytics.js     # Mock tests + charts
│       │   ├── ChatBot.js       # AI chatbot
│       │   └── Settings.js
│       ├── App.js
│       └── index.js
│
└── database/
    └── schema.sql
```

---

## 🗄️ Database Tables

| Table | Purpose |
|---|---|
| `users` | Auth + profile + XP + streaks |
| `study_plans` | AI-generated plans (JSON) |
| `tasks` | Study tasks with priorities |
| `pomodoro_sessions` | Focus timer history |
| `mock_tests` | Test scores |
| `chat_history` | AI chat messages |

---

## 🔑 API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
PATCH  /api/auth/profile

GET    /api/tasks
POST   /api/tasks
PATCH  /api/tasks/:id
DELETE /api/tasks/:id
GET    /api/tasks/stats

POST   /api/ai/generate-plan
GET    /api/ai/plans
POST   /api/ai/chat
GET    /api/ai/chat/history

GET    /api/analytics/dashboard
GET    /api/analytics/pomodoro
POST   /api/analytics/pomodoro
GET    /api/analytics/tests
POST   /api/analytics/tests
GET    /api/analytics/tests/analytics
GET    /api/analytics/tests/ai-suggestions
```

---

## 🐛 Troubleshooting

| Issue | Fix |
|---|---|
| `DB connection failed` | Ensure MySQL is running in XAMPP |
| `Invalid API key` | Add `OPENAI_API_KEY` to backend `.env` |
| CORS error | Check `FRONTEND_URL=http://localhost:3000` in `.env` |
| Port 3000 in use | `PORT=3001 npm start` in frontend |
| Port 5000 in use | Change `PORT=5001` in backend `.env` |
| `sequelize.sync` error | Re-import `database/schema.sql` |

---

## 🎮 Gamification System

- Complete a task → **+10 XP** (configurable per task)
- Finish a Pomodoro session → **+5 XP**
- Daily login streak → increasing XP bonuses
- Every **100 XP** → level up!

---

© 2024 ExamMaster AI · Built with ❤️ for students
