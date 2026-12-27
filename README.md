&#x20;\<div align="center">

# SmartQueue AI

### Intelligent Multi-Purpose Queue Management and Waiting-Time Prediction System

**Smarter Queues. Shorter Waiting Times. Better Service.**

A full-stack intelligent queue management system designed for Hospitals, Banks, and Shopping Malls.

\<p>   \<img src="[https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge\&logo=react\&logoColor=black)" />   \<img src="[https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge\&logo=nodedotjs\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge&logo=postgresql&logoColor=white](https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge\&logo=postgresql\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Machine_Learning-Linear_Regression-orange?style=for-the-badge](https://img.shields.io/badge/Machine_Learning-Linear_Regression-orange?style=for-the-badge)" /> \</p>

\<p>   \<img src="[https://img.shields.io/badge/Vite-Frontend_Tooling-646CFF?style=flat-square&logo=vite&logoColor=white](https://img.shields.io/badge/Vite-Frontend_Tooling-646CFF?style=flat-square\&logo=vite\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Express.js-API-black?style=flat-square&logo=express&logoColor=white](https://img.shields.io/badge/Express.js-API-black?style=flat-square\&logo=express\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/WebSockets-Real--Time-blue?style=flat-square](https://img.shields.io/badge/WebSockets-Real--Time-blue?style=flat-square)" />   \<img src="[https://img.shields.io/badge/Status-Development-success?style=flat-square](https://img.shields.io/badge/Status-Development-success?style=flat-square)" /> \</p>

\</div>

---

## 📌 Table of Contents

- [About the Project](#-about-the-project)
- [Project Objectives](#-project-objectives)
- [Technology Stack](#-technology-stack)
- [Application Modules](#-application-modules)
- [Key Features](#-key-features)
- [Advanced Queue Analytics](#-advanced-queue-analytics)
- [System Architecture](#-system-architecture)
- [Project Structure](#-project-structure)
- [Installation and Setup](#-installation-and-setup)
- [Demo Accounts](#-demo-accounts)
- [Testing and Verification](#-testing-and-verification)
- [Security](#-security)
- [Future Enhancements](#-future-enhancements)

---

## 🚀 About the Project

**SmartQueue AI** is an intelligent multi-purpose queue management application that simplifies customer service operations and reduces unnecessary waiting time.

The system allows customers to generate digital tokens, track their queue position in real time, book appointments, receive notifications, and submit feedback.

Staff members can manage daily queue operations, while administrators can monitor service performance through an analytics dashboard.

The application supports three major service sectors:

|      🏥 Hospital     |     🏦 Bank     |  🛍️ Shopping Mall |
| :------------------: | :-------------: | :----------------: |
| General Consultation |   Cash Deposit  |   Billing Counter  |
|  Department Services | Cash Withdrawal |  Customer Service  |
|     Patient Queue    | Account Opening |    Order Pickup    |
|                      |   Loan Enquiry  | Returns & Exchange |

## 🎯 Project Objectives

- Reduce customer waiting time.
- Simplify queue management operations.
- Provide real-time token tracking.
- Predict estimated waiting time using Machine Learning.
- Improve customer experience through notifications and feedback.
- Help administrators analyse queue performance.
- Support multiple service sectors in one application.

---

## 🛠️ Technology Stack

| Component               | Technology                  |
| ----------------------- | --------------------------- |
| Frontend                | React.js, Vite, JavaScript  |
| Backend                 | Node.js, Express.js         |
| Database                | PostgreSQL                  |
| Real-time Communication | WebSockets and Polling      |
| Machine Learning        | Linear Regression           |
| API Communication       | REST API                    |
| Authentication          | Bearer Token Authentication |
| Development Tools       | VS Code, npm                |

---

## 🧩 Application Modules

### 👤 1. Customer Portal

- Customer registration and login.
- Digital token generation.
- Service and sector selection.
- Live queue position tracking.
- Personal token history.
- Appointment booking.
- In-app notifications.
- Customer feedback and ratings.

### 👨‍💼 2. Staff Console

- Call the next waiting token.
- Start and complete customer services.
- Cancel tokens.
- Register walk-in customers.
- Mark called tokens as missed.
- Manage service counters.
- View upcoming appointments.
- Check in booked appointments and generate linked tokens.

### 📊 3. Admin Dashboard

- Monitor daily token statistics.
- View waiting, serving, completed, cancelled, and missed tokens.
- Monitor registered customers.
- Analyse average waiting and service time.
- View service-wise queue summaries.
- Monitor counter activity.
- Analyse peak-hour patterns.
- Review customer feedback and ratings.

### 📺 4. Public Queue Display

- Display current serving tokens.
- Show called and upcoming tokens.
- Display next waiting token.
- Show queue status across all three sectors.
- Protect private customer information.

---

## ✨ Key Features

### 1️⃣ Intelligent Digital Queue Management

- Generate digital queue tokens.
- Support Hospital, Bank, and Shopping Mall services.
- Track token status and queue position.
- View personal token history.
- QR-style digital token card.

### 2️⃣ Machine Learning Waiting-Time Prediction

- Uses Linear Regression for waiting-time prediction.
- Learns from historical completed service records.
- Retrieves historical data from PostgreSQL.
- Uses a baseline prediction when sufficient historical records are unavailable.
- Supports separate predictions for each service sector.

### 3️⃣ Customer Notifications

- Token generation notifications.
- Token called notifications.
- Service started and completed updates.
- Appointment booking notifications.
- Missed-token notifications.
- Mark notifications as read.

### 4️⃣ Customer Feedback and Ratings

- Rate completed services from 1 to 5 stars.
- Submit optional written comments.
- Display average customer ratings.
- Monitor review counts through the Admin Dashboard.

### 5️⃣ Appointment Booking

- Book appointments in advance.
- Select service sector and preferred date and time.
- Staff can view upcoming appointments.
- Check in booked customers.
- Generate queue tokens linked to appointments.
- Update appointment status after service completion.

### 6️⃣ Improved Public Queue Display

- Now Serving section.
- Called token section.
- Up Next section.
- Live queue status.
- Predicted waiting time.
- Privacy-friendly public display.

---

## 📈 Advanced Queue Analytics

SmartQueue AI includes additional operational monitoring features.

| Feature                     | Description                                          |
| --------------------------- | ---------------------------------------------------- |
| Service-wise Queue Overview | Displays queue summaries for different services.     |
| Peak-Hour Heatmap           | Shows weekday and hourly queue activity.             |
| Counter Activity            | Displays counter availability and queue assignments. |
| Missed-Token Tracking       | Records tokens marked as missed by staff.            |
| Missed-Token Analytics      | Displays missed-token statistics and recent records. |
| Appointment Check-In        | Connects booked appointments with queue tokens.      |

These enhancements extend the existing queue management system while retaining the customer, staff, notification, feedback, appointment, and prediction workflows.

---

## 🏗️ System Architecture

```text
                 SMARTQUEUE AI
                       |
          +------------+------------+
          |            |            |
      CUSTOMER       STAFF        ADMIN
       PORTAL       CONSOLE      DASHBOARD
          |            |            |
          +------------+------------+
                       |
                REACT FRONTEND
                       |
                  REST API
                       |
              NODE.JS + EXPRESS
                       |
          +------------+------------+
          |            |            |
      PostgreSQL   WebSockets    ML Predictor
       Database    & Polling    Linear Regression
          |            |            |
          +------------+------------+
                       |
              LIVE QUEUE UPDATES
```

### Frontend

Located in `frontend/`.

- Customer interface and authentication.
- Digital token generation and tracking.
- Notifications, feedback, and appointments.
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
- Notification management.
- Feedback and appointment management.
- Missed-token tracking and analytics.

### Database

Located in `database/`.

- `schema.sql` – Initial database schema.
- `migrations/001_mvp_auth.sql` – Authentication and user-related changes.
- `migrations/002_queue_experience_features.sql` – Notifications, feedback, and appointments.
- `migrations/003_advanced_queue_analytics.sql` – Advanced queue analytics and related database changes.

Database schema setup is designed to be non-destructive, preserving existing records.

---

## 📁 Project Structure

```text
SmartQueue-AI/
│
├── backend/
│   ├── src/
│   │   ├── index.js
│   │   ├── db.js
│   │   ├── auth.js
│   │   └── predictor.js
│   ├── test_api.mjs
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.js
│   │   └── style.css
│   └── package.json
│
├── database/
│   ├── schema.sql
│   └── migrations/
│       ├── 001_mvp_auth.sql
│       ├── 002_queue_experience_features.sql
│       └── 003_advanced_queue_analytics.sql
│
├── FEATURES_TEST_CHECKLIST.md
├── README.md
└── .gitignore
```

---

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

### 2. Create PostgreSQL Database

Create a PostgreSQL database named:

```sql
CREATE DATABASE smartqueue_ai;
```

Use the same database name in your backend configuration.

### 3. Configure Environment Variables

Create `backend/.env` using `backend/.env.example` as a reference.

Example:

```env
PORT=4000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/smartqueue_ai
```

Replace `YOUR_PASSWORD` with your own PostgreSQL password.

**Important:** Never upload your actual `.env` file or database credentials to GitHub.

### 4. Start the Backend

Open a terminal:

```bash
cd backend
npm install
npm run dev
```

Backend URL:

`http://localhost:4000`

Health check:

`http://localhost:4000/api/health`

### 5. Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

Open the frontend URL in your browser.

---

## 🔐 Demo Accounts

### Staff Console

| Field    | Details                 |
| -------- | ----------------------- |
| Email    | `staff@smartqueue.demo` |
| Password | `Staff@123`             |

### Admin Dashboard

| Field    | Details                 |
| -------- | ----------------------- |
| Email    | `admin@smartqueue.demo` |
| Password | `Admin@123`             |

Customers can register using the customer registration page.

These are demonstration credentials. Change them before any public production deployment.

---

## 🧪 Testing and Verification

### Backend Syntax Checks

```bash
cd backend

node --check src/index.js
node --check src/db.js
node --check src/auth.js
node --check src/predictor.js
```

### API Test Script

```bash
node test_api.mjs
```

### Frontend Production Build

```bash
cd frontend

npm install
npm run build
```

### Feature Verification

Refer to `FEATURES_TEST_CHECKLIST.md` for the project's feature verification checklist.

---

## 🔒 Security

- Passwords are hashed before storage.
- Authentication uses bearer tokens.
- Role-based access controls protect restricted operations.
- PostgreSQL stores application records.
- Environment variables are used for database credentials.
- Private customer information is not exposed on the public queue display.
- `.env` files and sensitive credentials are excluded from Git.

---

## 🚀 Future Enhancements

- SMS and email notifications.
- Mobile application support.
- Advanced machine learning prediction.
- Additional operational reports.
- Multi-branch queue management.

---

## 🎓 Project Goal

The main goal of **SmartQueue AI** is to modernise traditional queue management by combining real-time communication, digital token management, customer feedback, appointment booking, and Machine Learning-based waiting-time prediction.

The system aims to reduce unnecessary waiting, improve service efficiency, and create a smoother customer experience across multiple service sectors.

---

\<div align="center">

### 💡 SmartQueue AI

**Smarter Queues. Better Experiences. Intelligent Predictions.**

Built with ❤️ using React, Node.js, PostgreSQL, and Machine Learning.

\</div>
