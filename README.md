<div align="center">

# 🚀 SmartQueue AI

### Intelligent Multi-Purpose Queue Management and Waiting-Time Prediction System

**An intelligent queue management platform for Hospitals, Banks, and Shopping Malls.**

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-Framework-black?logo=express)
![Machine Learning](https://img.shields.io/badge/ML-Linear%20Regression-orange)

</div>

---

## 📌 Table of Contents

- [Project Overview](#-project-overview)
- [Technologies Used](#-technologies-used)
- [Main Features](#-main-features)
- [Five Additional Features](#-five-additional-features)
- [Project Architecture](#-project-architecture)
- [Installation and Setup](#-installation-and-setup)
- [Demo Accounts](#-demo-accounts)
- [Testing and Verification](#-testing-and-verification)
- [Security](#-security)
- [Deployment](#-deployment)
- [Future Enhancements](#-future-enhancements)
- [Project Goal](#-project-goal)

---

## 📖 Project Overview

SmartQueue AI is a full-stack intelligent queue management application developed using React, Node.js, Express, WebSockets, and PostgreSQL.

The system helps customers generate digital tokens, track queue progress in real time, book appointments, and provide service feedback.

It provides staff with efficient queue management tools and administrators with operational analytics and performance monitoring.

The platform supports three service sectors:

- 🏥 Hospitals
- 🏦 Banks
- 🛍️ Shopping Malls

## 🛠️ Technologies Used

| Category | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Real-time Communication | WebSockets and Polling |
| Machine Learning | Linear Regression |
| API | REST API |

## ✨ Main Features

### 1. 👤 Customer Management

- Customer registration and login.
- Secure password hashing and authentication.
- Role-based access for customers, staff, and administrators.

### 2. 🎫 Digital Queue Management

- Generate digital queue tokens.
- Select Hospital, Bank, or Shopping Mall services.
- Track token status and queue position.
- View personal token history.
- QR-style digital token card.

### 3. 🧑‍💼 Staff Queue Management

- Call the next waiting token.
- Start and complete customer services.
- Cancel tokens.
- Register walk-in customers.
- Open and close service counters.

### 4. 🤖 Machine Learning Waiting-Time Prediction

- Linear Regression-based waiting-time prediction.
- Uses historical completed service records from PostgreSQL.
- Uses a baseline prediction when sufficient historical records are unavailable.
- Supports separate predictions for each service sector.

### 5. 📊 Admin Dashboard

- Daily token statistics.
- Waiting, serving, completed, and cancelled token counts.
- Registered customer statistics.
- Average waiting and service time.
- Counter management.
- Queue and operational analytics.

## 🌟 Five Additional Features

### 1. 🔔 Customer Notifications

- In-app notifications for token generation.
- Notifications when a token is called.
- Service started and completed updates.
- Cancellation and appointment booking notifications.
- Mark notifications as read.

### 2. ⭐ Customer Feedback and Ratings

- Customers can rate completed services from 1 to 5 stars.
- Optional written comments.
- Admin dashboard displays average ratings and review counts.

### 3. 📈 Peak-Hour Analytics

- Identifies the busiest hour for each service sector.
- Uses ticket history from the last 30 days.
- Helps administrators understand busy periods.

### 4. 🖥️ Improved Public Queue Display

- Displays Now Serving, Called, and Up Next sections.
- Highlights the next waiting token.
- Shows predicted waiting time.
- Protects private customer information.

### 5. 📅 Appointment Booking

- Customers can book appointments in advance.
- Supports Hospital, Bank, and Shopping Mall services.
- Customers select their preferred date and time.
- Staff can view upcoming appointments for the selected sector.

## 🏗️ Project Architecture

### Frontend

Located in `frontend/`.

- Customer interface and authentication.
- Digital token generation and tracking.
- Customer notifications, feedback, and appointments.
- Staff queue management.
- Admin dashboard and analytics.
- Public queue display.

### Backend

Located in `backend/`.

- REST API and WebSocket server.
- Authentication and role management.
- Queue and token operations.
- PostgreSQL database integration.
- Waiting-time prediction.
- Notifications, feedback, and appointment management.
- Analytics services.

### Database

Located in `database/`.

- `schema.sql` – Initial database schema.
- `migrations/001_mvp_auth.sql` – Authentication and user-related changes.
- `migrations/002_queue_experience_features.sql` – Notifications, feedback, and appointments.

Database schema setup is designed to be non-destructive. Existing records are preserved.

## ⚙️ Installation and Setup

### Prerequisites

- Node.js 20 or later.
- PostgreSQL 15 or later.
- npm.
- VS Code (recommended).

### 1. Clone the Repository

```bash
git clone https://github.com/samiksha49/SmartQueue-AI-Intelligent-Multi-Purpose-Queue-Management-and-Waiting-Time-Prediction-System.git

cd SmartQueue-AI-Intelligent-Multi-Purpose-Queue-Management-and-Waiting-Time-Prediction-System
```

### 2. Create the PostgreSQL Database

Create a database named `smartqueue_ai` in PostgreSQL, or choose another name and use it consistently in your configuration.

### 3. Configure Environment Variables

Create `backend/.env` using `backend/.env.example` as a reference.

Example:

```env
PORT=4000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/smartqueue_ai
```

Replace `YOUR_PASSWORD` with your own PostgreSQL password.

**Important:** Never upload your actual `.env` file to GitHub.

### 4. Install and Start the Backend

```bash
cd backend
npm install
npm run dev
```

Backend URL: `http://localhost:4000`

Health check: `http://localhost:4000/api/health`

### 5. Install and Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

Open the frontend URL in your browser.

## 🔑 Demo Accounts

**Staff Console**

- Email: `staff@smartqueue.demo`
- Password: `Staff@123`

**Admin Dashboard**

- Email: `admin@smartqueue.demo`
- Password: `Admin@123`

Customers can register using the registration page.

These are demonstration credentials. Change them before any public production deployment.

## 🧪 Testing and Verification

### Backend Syntax Checks

```bash
cd backend

node --check src/index.js
node --check src/db.js
node --check src/auth.js
node --check src/predictor.js
```

### Run API Tests

```bash
node test_api.mjs
```

### Frontend Production Build

```bash
cd frontend

npm install
npm run build
```

## 🔐 Security

- Passwords are hashed before storage.
- Authentication uses bearer tokens.
- Role-based access controls protect restricted operations.
- PostgreSQL stores application records.
- Environment variables are used for database credentials.
- Private customer information is not exposed on the public queue display.
- Never commit `.env` files, passwords, or other secrets.

## 🌐 Deployment

**Status: Coming Soon**

SmartQueue AI is currently available to run locally by following the installation and setup instructions.

Cloud deployment and live application hosting are planned for a future release.

Live demo and deployment links will be added after deployment is completed.

## 🚀 Future Enhancements

- SMS and email notifications.
- Mobile application support.
- Advanced machine learning prediction.
- Additional operational reports.
- Multi-branch queue management.

## 🎯 Project Goal

The goal of SmartQueue AI is to reduce customer waiting time, improve service efficiency, simplify queue operations, and provide intelligent waiting-time predictions across multiple service sectors.

---

<div align="center">

### SmartQueue AI

**Making Queue Management Smarter and Faster!** 🚀

</div>
