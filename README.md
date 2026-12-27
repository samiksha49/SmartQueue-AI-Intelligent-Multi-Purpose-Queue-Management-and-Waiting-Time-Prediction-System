\# SmartQueue AI

\## Intelligent Multi-Purpose Queue Management and Waiting-Time Prediction System



A full-stack queue management application built using React, Node.js, Express, WebSockets, and PostgreSQL. SmartQueue AI provides intelligent queue management and waiting-time prediction for \*\*Hospitals, Banks, and Shopping Malls\*\*.



\## Project Overview



SmartQueue AI helps customers generate digital tokens, track queue progress, book appointments, and provide service feedback. Staff can manage queues, while administrators can monitor operations and analyse performance.



\## Technologies Used



\- \*\*Frontend:\*\* React.js, Vite, JavaScript

\- \*\*Backend:\*\* Node.js, Express.js

\- \*\*Database:\*\* PostgreSQL

\- \*\*Real-time Communication:\*\* WebSockets and Polling

\- \*\*Machine Learning:\*\* Linear Regression

\- \*\*API:\*\* REST API



\## Main Features



\### 1. Customer Management

\- Customer registration and login.

\- Secure password hashing and authentication.

\- Role-based access for customers, staff, and administrators.



\### 2. Digital Queue Management

\- Generate digital queue tokens.

\- Select Hospital, Bank, or Shopping Mall services.

\- Track token status and queue position.

\- View personal token history.

\- QR-style digital token card.



\### 3. Staff Queue Management

\- Call the next waiting token.

\- Start and complete customer services.

\- Cancel tokens.

\- Register walk-in customers.

\- Open and close service counters.



\### 4. Machine Learning Waiting-Time Prediction

\- Linear Regression-based waiting-time prediction.

\- Uses historical completed service records from PostgreSQL.

\- Uses a baseline prediction when sufficient historical records are unavailable.

\- Supports separate predictions for each service sector.



\### 5. Admin Dashboard

\- Daily token statistics.

\- Waiting, serving, completed, and cancelled token counts.

\- Registered customer statistics.

\- Average waiting and service time.

\- Counter management.

\- Queue and operational analytics.



\## Five Additional Features



\### 1. Customer Notifications

\- In-app notifications for token generation.

\- Notifications when a token is called.

\- Service started and completed updates.

\- Cancellation and appointment booking notifications.

\- Mark notifications as read.



\### 2. Customer Feedback and Ratings

\- Customers can rate completed services from 1 to 5 stars.

\- Optional written comments.

\- Admin dashboard displays average ratings and review counts.



\### 3. Peak-Hour Analytics

\- Identifies the busiest hour for each service sector.

\- Uses ticket history from the last 30 days.

\- Helps administrators understand busy periods.



\### 4. Improved Public Queue Display

\- Displays Now Serving, Called, and Up Next sections.

\- Highlights the next waiting token.

\- Shows predicted waiting time.

\- Protects private customer information.



\### 5. Appointment Booking

\- Customers can book appointments in advance.

\- Supports Hospital, Bank, and Shopping Mall services.

\- Customers select their preferred date and time.

\- Staff can view upcoming appointments for the selected sector.



\## Project Architecture



\### Frontend

Located in `frontend/`.



\- Customer interface and authentication.

\- Digital token generation and tracking.

\- Customer notifications, feedback, and appointments.

\- Staff queue management.

\- Admin dashboard and analytics.

\- Public queue display.



\### Backend

Located in `backend/`.



\- REST API and WebSocket server.

\- Authentication and role management.

\- Queue and token operations.

\- PostgreSQL database integration.

\- Waiting-time prediction.

\- Notifications, feedback, and appointment management.

\- Analytics services.



\### Database

Located in `database/`.



\- `schema.sql` – Initial database schema.

\- `migrations/001\_mvp\_auth.sql` – Authentication and user-related changes.

\- `migrations/002\_queue\_experience\_features.sql` – Notifications, feedback, and appointments.



Database schema setup is designed to be non-destructive. Existing records are preserved.



\## Prerequisites



\- Node.js 20 or later.

\- PostgreSQL 15 or later.

\- npm.

\- VS Code (recommended).



\## Installation and Setup



\### 1. Clone the Repository



```bash

git clone https://github.com/samiksha49/SmartQueue-AI-Intelligent-Multi-Purpose-Queue-Management-and-Waiting-Time-Prediction-System.git

cd SmartQueue-AI-Intelligent-Multi-Purpose-Queue-Management-and-Waiting-Time-Prediction-System

```



\### 2. Create the PostgreSQL Database



Create a database named `smartqueue\_ai` in PostgreSQL, or choose another name and use it consistently in your configuration.



\### 3. Configure Environment Variables



Create `backend/.env` using `backend/.env.example` as a reference.



Example:



```env

PORT=4000

DATABASE\_URL=postgresql://postgres:YOUR\_PASSWORD@localhost:5432/smartqueue\_ai

```



Replace `YOUR\_PASSWORD` with your own PostgreSQL password.



Do not upload your actual `.env` file to GitHub.



\### 4. Install and Start the Backend



Open a terminal in the project root:



```bash

cd backend

npm install

npm run dev

```



Backend URL: `http://localhost:4000`



Health check: `http://localhost:4000/api/health`



\### 5. Install and Start the Frontend



Open another terminal in the project root:



```bash

cd frontend

npm install

npm run dev

```



Frontend URL: `http://localhost:5173`



Open the frontend URL in your browser.



\## Demo Accounts



\*\*Staff Console\*\*

\- Email: `staff@smartqueue.demo`

\- Password: `Staff@123`



\*\*Admin Dashboard\*\*

\- Email: `admin@smartqueue.demo`

\- Password: `Admin@123`



Customers can register using the registration page.



These are demonstration credentials. Change them before any public production deployment.



\## Testing and Verification



Backend syntax checks:



```bash

cd backend

node --check src/index.js

node --check src/db.js

node --check src/auth.js

node --check src/predictor.js

```



Run the API test script:



```bash

node test\_api.mjs

```



Frontend production build:



```bash

cd frontend

npm install

npm run build

```



\## Security



\- Passwords are hashed before storage.

\- Authentication uses bearer tokens.

\- Role-based access controls protect restricted operations.

\- PostgreSQL stores application records.

\- Environment variables are used for database credentials.

\- Private customer information is not exposed on the public queue display.

\- Never commit `.env` files, passwords, or other secrets.



\## Future Enhancements



\- SMS and email notifications.

\- Mobile application support.

\- Advanced machine learning prediction.

\- Additional operational reports.

\- Multi-branch queue management.



\## Project Goal



The goal of SmartQueue AI is to reduce customer waiting time, improve service efficiency, simplify queue operations, and provide intelligent waiting-time predictions across multiple service sectors.



## Additional Queue Operations & Analytics

- Service-wise and department-style queue summaries across Hospital, Bank, and Shopping Mall services.
- Weekday/hour peak-demand heatmap based on the last 30 days of ticket records.
- Counter activity overview showing open/closed state and active, serving, and waiting assignments.
- Missed-token tracking: staff can mark a called token as missed when a customer does not arrive; administrators can monitor missed-token totals.

These additions are non-destructive. Existing token, appointment, notification, feedback, and prediction workflows remain available.
