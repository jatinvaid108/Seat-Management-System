# 🪑 Seat Management System

A full-stack MERN application designed to maximize office seat utilization using bench-based priority allocation, floater seats, and smart booking rules.

---

## 🚀 Project Overview

The Seat Management System allows employees to:

- Book seats based on bench priority schedule
- Access floater seats (first-come-first-serve)
- Release seats if working from home or on leave
- Follow a 3 PM rule for next-day booking
- View real-time seat availability

This system ensures fair seat allocation while maximizing utilization.

---

## 🛠 Tech Stack

**Frontend**
- React (Vite)
- Tailwind CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- JWT Authentication

---

## ✨ Key Features

### 🔐 Authentication
- JWT-based login & registration
- Protected routes

### 🏢 Bench-Based Priority System
- 50 seats (40 designated + 10 floater)
- 80 employees divided into Bench 1 & Bench 2
- Alternate weekly priority schedule
- Designated seats auto-reserved for priority bench

### 🪑 Smart Booking Rules
- Booking allowed only after 3 PM
- Only next-day booking allowed
- Weekend & holiday restrictions
- Cannot double book
- Cannot book past dates

### 🔁 Release Mechanism
- Employees can release their seat
- Released seats become available to other bench
- Cross-bench booking supported only for released/floater seats

### 📊 Real-Time Dashboard
- Color-coded seat grid
- Seat summary panel
- Booking status indicators
- My seat highlighting
- Hover tooltips

---

## 📸 Screenshots

### 🔐 Login Page
![Login](screenshots/Login.png)

Secure JWT-based authentication system allowing employees to log in based on their registered bench.

---

### 📝 Registration Page
![Register](screenshots/Register.png)

New employees can self-register and get assigned to their respective bench groups.

---

### 🪑 Dashboard View
![Dashboard](screenshots/DashBoard.png)

Interactive seat grid with real-time availability, bench priority logic, and color-coded seat status.

---

### 🔁 Seat Release
![Release](screenshots/ReleaseSeat.png)

Employees can release their reserved seats, making them available for cross-bench booking.

---

### 📅 Holiday Management
![Holiday](screenshots/Holidays.png)

Prevents booking on configured holidays and weekends to maintain booking policy compliance.

---

### 🏠 Initial Landing Page
![Initial](screenshots/InitialPage.png)

Clean entry interface providing access to login and registration features.

---

## ⚙️ Installation & Setup

### 1️⃣ Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/Seat-Management-System.git
cd Seat-Management-System

2️⃣ Backend Setup
cd backend
npm install

Create .env file:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key

Run backend:

npm run dev
3️⃣ Frontend Setup
cd frontend
npm install
npm run dev