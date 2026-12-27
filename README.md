 
<div align="center">

# 🚀 SmartQueue AI

### Intelligent Multi-Purpose Queue Management and Waiting-Time Prediction System

**Smarter Queues. Shorter Waits. Better Service.**

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" />
</p>
<p>
  <img src="https://img.shields.io/badge/WebSockets-Real--Time-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Machine%20Learning-Linear%20Regression-orange?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Status-Active-success?style=for-the-badge" />
</p>

</div>

---

## 🌟 About the Project

**SmartQueue AI** is a full-stack intelligent queue management system designed to simplify waiting-line management and improve customer experiences.

The application supports three different environments:

- 🏥 **Hospital** – Manage patient queues and consultations.
- 🏦 **Bank** – Organise banking services and customer queues.
- 🛍️ **Shopping Mall** – Manage customer services, billing and order pickup.

It generates digital tokens, displays live queue updates and predicts waiting times using Machine Learning.

## 🎯 Project Objectives

- Reduce unnecessary waiting time.
- Provide real-time queue updates.
- Improve customer convenience.
- Help staff manage queues efficiently.
- Predict waiting times using historical service data.
- Provide administrators with useful analytics and reports.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Vite | Frontend development server |
| Node.js | Backend runtime |
| Express.js | REST API development |
| PostgreSQL | Database management |
| WebSockets | Real-time queue updates |
| Linear Regression | Waiting-time prediction |
| JavaScript | Application development |

---

## ✨ Key Features

### 👤 1. Customer Management
- Customer registration and login.
- Digital token generation.
- Token history.
- Appointment booking.
- Customer profile management.

### 🎫 2. Intelligent Queue Management
- Separate queues for Hospital, Bank and Shopping Mall.
- Automatic token generation.
- Priority-based queue handling.
- Live token status updates.
- Queue position tracking.
- Staff-controlled token management.

### 🤖 3. AI-Based Waiting-Time Prediction
- Linear Regression-based prediction.
- Uses completed service records as historical data.
- Estimates customer waiting time.
- Uses a fallback estimation method when sufficient historical records are unavailable.

### 🔔 4. Customer Notifications
- Token generation notifications.
- Token called notifications.
- Service-started notifications.
- Service-completed notifications.
- Missed-token notifications.

### ⭐ 5. Customer Feedback and Ratings
- Customers can submit service ratings.
- Feedback is stored for analysis.
- Administrators can view customer satisfaction information.

### 📊 6. Peak-Hour Analytics
- Analyse queue activity by hour.
- Identify busy periods.
- Compare activity across sectors.
- View a 24-hour peak-hour heatmap.

### 📱 7. Digital Public Queue Display
- Live token display.
- Current serving token.
- Next token information.
- Up-next queue information.
- Separate public displays for all three sectors.

### 📅 8. Appointment Booking
- Book appointments for available services.
- Staff can check in booked appointments.
- Checked-in appointments generate queue tokens.
- Completed appointments are updated automatically.

### 🏥 9. Advanced Queue Analytics
- Service-wise queue overview.
- Department-wise queue activity.
- Counter availability monitoring.
- Counter activity overview.
- Missed-token tracking.
- Missed-token statistics and reporting.

### 🔐 10. Role-Based Access
- Customer access.
- Staff dashboard.
- Administrator dashboard.
- Protected application operations.

---

## 🏗️ System Architecture

```text
                  SMARTQUEUE AI
                        |
          +-------------+-------------+
          |             |             |
       HOSPITAL        BANK       SHOPPING MALL
          |             |             |
          +-------------+-------------+
                        |
                REACT FRONTEND
                        |
                EXPRESS REST API
                        |
          +-------------+-------------+
          |             |             |
      PostgreSQL    WebSockets    ML Predictor
          |             |             |
          +-------------+-------------+
                        |
              LIVE QUEUE UPDATES
                        |
              CUSTOMER / STAFF /
                ADMIN DASHBOARDS
```

---

## 📂 Project Structure

```text
SmartQueue_AI/
│
├── backend/
│   ├── src/
│   │   ├── components/
│   │   ├── db.js
│   │   ├── index.js
│   │   ├── auth.js
│   │   └── predictor.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── api.js
│   │   └── style.css
│   └── package.json
│
├── database/
│   ├── schema.sql
│   └── migrations/
│
├── FEATURES_TEST_CHECKLIST.md
└── README.md
```

---

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/samiksha49/SmartQueue-AI-Intelligent-Multi-Purpose-Queue-Management-and-Waiting-Time-Prediction-System.git
```

### 2. Navigate to the Project

```bash
cd SmartQueue_AI_All_5_Features_Updated
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure your PostgreSQL database connection.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:4000
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

### 5. Database Setup

- Install and start PostgreSQL.
- Create the required database.
- Configure the database connection in the backend `.env` file.
- Run the database schema and required migrations.

---

## 🧪 Testing

The application can be tested using the following modules:

| Module | Testing |
|---|---|
| Customer Portal | Registration, login and token history |
| Queue Management | Token generation and status updates |
| Appointment Booking | Booking, check-in and completion |
| Notifications | Customer notification records |
| Staff Dashboard | Call, start, complete and miss tokens |
| Admin Dashboard | Queue analytics and reports |
| Public Display | Live queue monitoring |
| ML Prediction | Waiting-time estimation |

Refer to `FEATURES_TEST_CHECKLIST.md` for the project testing checklist.

---

## 🔒 Security and Data Management

- Role-based access control.
- Protected backend operations.
- Environment variables for sensitive configuration.
- PostgreSQL database persistence.
- Password hashing.
- Input validation.

---

## 🚀 Future Enhancements

- SMS and WhatsApp notifications.
- Cloud deployment.
- Mobile application support.
- More advanced predictive analytics.
- Additional service integrations.

---

## 🎓 Project Goal

SmartQueue AI aims to transform traditional queue management into an intelligent, efficient and customer-friendly digital experience.

**Making every queue smarter and every waiting experience better!**

---
 
<div align="center">

## 🚀 SmartQueue AI

### Making Queues Smarter, Faster & Easier!

**Smart Technology. Intelligent Predictions. Seamless Customer Experience.**

⭐ Built with React | Node.js | Express | PostgreSQL | Machine Learning ⭐

---

**Thank you for visiting SmartQueue AI! 💙**

</div>

