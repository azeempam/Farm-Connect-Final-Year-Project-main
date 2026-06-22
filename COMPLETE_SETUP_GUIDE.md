# FarmConnect - Paddy Marketplace & Agricultural Machine Booking System
## Complete Full-Stack Web Application Guide

---

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Features](#features)
4. [Project Structure](#project-structure)
5. [Backend Setup](#backend-setup)
6. [Frontend Setup](#frontend-setup)
7. [WhatsApp Integration](#whatsapp-integration)
8. [API Endpoints](#api-endpoints)
9. [Database Schema](#database-schema)
10. [Deployment Guide](#deployment-guide)

---

## 🌿 Project Overview

**FarmConnect** is a complete agricultural platform that connects farmers with equipment rental services and rice markets. It enables:

- **Farmers** to book tractors/harvesters
- **Farmers** to sell paddy to rice mills
- **Buyers** to order rice from mills
- **Real-time WhatsApp notifications** for all transactions

This is a production-ready application suitable for a final-year university project demonstration.

---

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js v18+
- **Framework**: Express.js 4.22.1
- **Database**: MySQL 8.0+
- **Authentication**: JWT (jsonwebtoken)
- **WhatsApp**: whatsapp-web.js
- **Password Hashing**: bcrypt

### Frontend
- **Framework**: React 18.2.0
- **Router**: React Router 6.20.0
- **HTTP Client**: Axios 1.6.0
- **Styling**: CSS with theme support
- **State Management**: React Context API

### Infrastructure
- **Development Port**: 8080 (Backend), 3000 (Frontend)
- **Database Port**: 3306
- **Environment**: Windows/Linux/macOS

---

## ✨ Features

### 1. User Authentication
- ✅ User registration with username, phone, password
- ✅ Password hashing with bcrypt
- ✅ JWT-based authentication
- ✅ Phone number validation (Sri Lankan format: 94XXXXXXXXX)
- ✅ Welcome WhatsApp message on registration
- ✅ Login success WhatsApp notification

### 2. Equipment Booking
- ✅ Book tractors and harvesters
- ✅ Select booking date and duration
- ✅ View all user bookings
- ✅ Booking status tracking (pending, confirmed, completed, cancelled)
- ✅ WhatsApp confirmation after booking
- ✅ Cost estimation

### 3. Paddy Selling
- ✅ Submit paddy selling requests
- ✅ Select paddy type (white/red)
- ✅ Grade selection (A, B, C)
- ✅ Quantity and expected price
- ✅ Harvest date tracking
- ✅ WhatsApp confirmation after submission
- ✅ Status tracking (pending, approved, completed, rejected)

### 4. Rice Marketplace
- ✅ Browse available rice mills
- ✅ Place rice orders from mills
- ✅ View mill pricing and locations
- ✅ Automatic price calculation based on quantity
- ✅ Order status tracking
- ✅ WhatsApp order confirmation
- ✅ Delivery location management

### 5. WhatsApp Integration
- ✅ Automatic message sending on registration
- ✅ Login confirmation messages
- ✅ Booking confirmation messages
- ✅ Selling request confirmations
- ✅ Order placement confirmations
- ✅ QR code login for WhatsApp Web
- ✅ Session persistence with LocalAuth
- ✅ Real-time message delivery

### 6. Admin Dashboard
- ✅ Manage users
- ✅ View all bookings
- ✅ Manage selling requests
- ✅ Process orders
- ✅ Admin statistics and overview

---

## 📁 Project Structure

```
project/new fixed/
├── backend/
│   ├── config/
│   │   └── db.js                 # MySQL database configuration
│   ├── controllers/
│   │   ├── AuthController.js     # User registration & login
│   │   ├── BookingController.js  # Equipment booking logic
│   │   ├── SellingController.js  # Paddy selling logic
│   │   ├── OrderController.js    # Rice order logic
│   │   └── ...
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification
│   │   ├── adminAuth.js          # Admin role check
│   │   └── upload.js             # File upload handling
│   ├── models/
│   │   ├── User.js               # User database model
│   │   ├── Booking.js            # Booking database model
│   │   ├── Selling.js            # Selling request model
│   │   ├── Order.js              # Order database model
│   │   └── ...
│   ├── routes/
│   │   ├── auth.routes.js        # Authentication endpoints
│   │   ├── booking.routes.js     # Booking endpoints
│   │   ├── selling.routes.js     # Selling endpoints
│   │   ├── order.routes.js       # Order endpoints
│   │   └── ...
│   ├── services/
│   │   ├── whatsappService.js    # WhatsApp message handling
│   │   └── ...
│   ├── scripts/
│   │   ├── loadDatabase.js       # Database initialization
│   │   └── ...
│   ├── server.js                 # Main Express server
│   ├── package.json              # Dependencies
│   └── .env                       # Environment variables
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── NavBar.js          # Navigation component
    │   │   ├── Footer.js          # Footer component
    │   │   ├── ProtectedRoute.js  # Route protection
    │   │   └── ...
    │   ├── pages/
    │   │   ├── Account_sign_up_new.js    # Registration page
    │   │   ├── Account_sign_in_new.js    # Login page
    │   │   ├── BookingPage_new.js        # Booking page
    │   │   ├── Selling_new.js            # Selling page
    │   │   ├── RiceMarketplace_new.js    # Marketplace page
    │   │   ├── Home.js            # Home page
    │   │   └── ...
    │   ├── services/
    │   │   └── apiService.js      # API client & services
    │   ├── contexts/
    │   │   └── FarmerAuthContext.js # Auth state management
    │   ├── App.js                 # Main app component
    │   └── index.js               # React entry point
    ├── public/
    │   └── index.html             # HTML template
    ├── package.json               # Dependencies
    └── .env                        # Environment variables
```

---

## 🚀 Backend Setup

### 1. Prerequisites
```bash
# Check Node.js version
node --version  # Should be v18+
npm --version   # Should be v9+

# Check MySQL
mysql --version  # MySQL 8.0+
```

### 2. Install Dependencies
```bash
cd "C:\Users\THARINDU\Desktop\project\new fixed\backend"
npm install
```

### 3. Create `.env` File
```bash
# Create backend/.env file with:
PORT=8080
JWT_SECRET=your_super_secret_key_change_this_in_production
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=farmconnect
```

### 4. Setup MySQL Database
```bash
# Login to MySQL
mysql -u root -p

# Run this in MySQL:
CREATE DATABASE farmconnect;
USE farmconnect;

# Import database schema
SOURCE backend/COMPLETE_FIXED_DATABASE.sql;
```

### 5. Start Backend Server
```bash
cd backend
npm start

# Expected output:
# 🚀 Server → http://localhost:8080
# ✅ MySQL connected successfully
# 🔄 Initializing WhatsApp client...
```

---

## 🎨 Frontend Setup

### 1. Install Dependencies
```bash
cd "C:\Users\THARINDU\Desktop\project\new fixed\frontend"
npm install
```

### 2. Create `.env` File
```bash
# Create frontend/.env file with:
REACT_APP_API_URL=http://localhost:8080/api
```

### 3. Start Frontend Development Server
```bash
npm start

# Opens http://localhost:3000 in browser
```

---

## 📱 WhatsApp Integration Setup

### 1. What You Need
- Active WhatsApp account on your phone
- Backend server running
- WhatsApp Web support (for the QR code login)

### 2. How It Works

1. **QR Code Login**
   - When backend starts, it displays a QR code in terminal
   - Scan with phone's WhatsApp app
   - Authenticates with WhatsApp Web

2. **Automatic Messages**
   - Registration → Welcome message
   - Login → "Login successful" message
   - Booking → Booking confirmation message
   - Selling → Submission confirmation
   - Order → Order confirmation message

3. **Message Format**
   ```
   Phone number + "@c.us" = WhatsApp chat ID
   Example: 94712345678@c.us
   ```

### 3. Backend WhatsApp Service
```javascript
// File: backend/services/whatsappService.js

Features:
- QR code generation via qrcode-terminal
- Session persistence with LocalAuth
- Automatic reconnection
- Error handling
- Message queue support
```

### 4. Testing WhatsApp Integration
```javascript
// File: backend/server.js shows QR code on startup

// API endpoint to check status:
GET http://localhost:8080/api/whatsapp/status

// Response:
{
  "isReady": true,
  "whatsappStatus": "Authorized",
  "timestamp": "2024-06-12T10:30:00Z"
}
```

---

## 📡 API Endpoints

### Authentication Endpoints

```bash
# Register New User
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_farmer",
  "phone": "94712345678",
  "password": "secure_password123"
}

Response:
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "john_farmer",
    "phone": "94712345678"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}

# WhatsApp Message Sent:
"Welcome to FarmConnect! 🌿 Your account has been created."
```

---

```bash
# Login
POST /api/auth/login
Content-Type: application/json

{
  "phone": "94712345678",
  "password": "secure_password123"
}

Response:
{
  "message": "Login successful",
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}

# WhatsApp Message Sent:
"Login successful! Welcome back to FarmConnect. 🌿"
```

---

### Booking Endpoints

```bash
# Create Booking
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": 1,
  "machineType": "tractor",
  "bookingDate": "2024-06-15",
  "duration": 3,
  "location": "Colombo District",
  "cost": 1500
}

Response:
{
  "id": 101,
  "status": "pending",
  "message": "Booking created successfully"
}

# WhatsApp Confirmation:
"Your booking for tractor on 2024-06-15 has been confirmed! 🚜"
```

---

```bash
# Get User Bookings
GET /api/bookings/user/:userId
Authorization: Bearer <token>

Response:
[
  {
    "id": 101,
    "machineType": "tractor",
    "bookingDate": "2024-06-15",
    "duration": 3,
    "location": "Colombo District",
    "cost": 1500,
    "status": "confirmed"
  }
]
```

---

### Selling Endpoints

```bash
# Submit Selling Request
POST /api/sell-request
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": 1,
  "paddyType": "white",
  "quantity": 1000,
  "qualityGrade": "A",
  "harvestDate": "2024-06-10",
  "location": "Polonnaruwa",
  "expectedPrice": 45.50
}

Response:
{
  "id": 201,
  "status": "pending",
  "message": "Selling request submitted"
}

# WhatsApp Confirmation:
"Your paddy selling request (1000kg Grade A) has been submitted! 🌾"
```

---

### Order Endpoints

```bash
# Place Order
POST /api/order
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": 1,
  "millId": 1,
  "riceType": "white",
  "quantity": 50,
  "deliveryLocation": "Colombo",
  "estimatedDelivery": "2024-06-20",
  "totalPrice": 4250
}

Response:
{
  "id": 301,
  "status": "pending",
  "message": "Order placed successfully"
}

# WhatsApp Confirmation:
"Your rice order (50kg White) from Colombo Mills is confirmed! 🛒"
```

---

## 🗄 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Bookings Table
```sql
CREATE TABLE bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  machineType VARCHAR(50) NOT NULL,
  bookingDate DATE NOT NULL,
  duration INT NOT NULL,
  location VARCHAR(255),
  cost DECIMAL(10,2),
  status VARCHAR(50) DEFAULT 'pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Sell_Requests Table
```sql
CREATE TABLE sell_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  paddyType VARCHAR(50) NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  qualityGrade VARCHAR(10),
  harvestDate DATE,
  location VARCHAR(255),
  expectedPrice DECIMAL(10,2),
  status VARCHAR(50) DEFAULT 'pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Orders Table
```sql
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  mill_id INT,
  riceType VARCHAR(50) NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  deliveryLocation VARCHAR(255),
  estimatedDelivery DATE,
  totalPrice DECIMAL(10,2),
  status VARCHAR(50) DEFAULT 'pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 🎯 Frontend Component Usage

### Use New Components in App.js

Replace the imports in `frontend/src/App.js`:

```javascript
// OLD - Replace these:
import Account_sign_in from "./pages/Account_sign_in.js";
import Account_sign_up from "./pages/Account_sign_up.js";
import BookingPage from "./pages/BookingPage.js";
import Selling from "./pages/Selling.js";
import RiceMarketplace from "./pages/RiceMarketplace.js";

// NEW - With these:
import Account_sign_in from "./pages/Account_sign_in_new.js";
import Account_sign_up from "./pages/Account_sign_up_new.js";
import BookingPage from "./pages/BookingPage_new.js";
import Selling from "./pages/Selling_new.js";
import RiceMarketplace from "./pages/RiceMarketplace_new.js";

// In the routing section, update the page names:
const [currentPage, setCurrentPage] = useState("Home");

// Components will automatically handle integration with backend
```

### Frontend Flow

1. **Registration**
   - User fills registration form
   - API calls POST `/api/auth/register`
   - Backend hashes password and stores in DB
   - WhatsApp message sent automatically
   - Token stored in localStorage

2. **Login**
   - User enters phone and password
   - API calls POST `/api/auth/login`
   - Backend verifies credentials
   - JWT token returned
   - WhatsApp confirmation sent
   - User logged in, token stored

3. **Booking Equipment**
   - User fills booking form
   - API calls POST `/api/bookings`
   - Backend saves booking and sends WhatsApp
   - Booking appears in user's booking list
   - Status updates visible in real-time

4. **Selling Paddy**
   - User submits selling request form
   - API calls POST `/api/sell-request`
   - Backend saves request and sends WhatsApp
   - Request appears in selling list
   - Admin can process requests

5. **Ordering Rice**
   - User selects mill and quantity
   - Price calculated automatically
   - API calls POST `/api/order`
   - WhatsApp order confirmation sent
   - Order tracked with status updates

---

## 🚢 Deployment Guide

### Deploy Backend (Heroku Example)

```bash
# 1. Install Heroku CLI
npm install -g heroku

# 2. Login to Heroku
heroku login

# 3. Create app
cd backend
heroku create your-app-name

# 4. Add MySQL database
heroku addons:create cleardb:ignite

# 5. Set environment variables
heroku config:set JWT_SECRET=your_secret_key
heroku config:set DB_HOST=mysql_host
heroku config:set DB_USER=mysql_user
heroku config:set DB_PASSWORD=mysql_password

# 6. Deploy
git push heroku main
```

### Deploy Frontend (Vercel Example)

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Deploy
cd frontend
vercel

# 3. Set environment variables in Vercel dashboard
# REACT_APP_API_URL=https://your-api.herokuapp.com/api

# 4. Redeploy
vercel --prod
```

---

## 🧪 Testing the Application

### Manual Testing Checklist

```
✅ User Registration
  - Navigate to Sign Up page
  - Fill form with: username, phone (94...), password
  - Check if WhatsApp message received
  - Verify user created in database

✅ User Login
  - Navigate to Sign In page
  - Enter registered phone and password
  - Check if WhatsApp login message received
  - Verify token stored in localStorage

✅ Equipment Booking
  - Login as user
  - Navigate to Booking page
  - Fill booking form
  - Check if WhatsApp confirmation received
  - Verify booking appears in list

✅ Paddy Selling
  - Login as user
  - Navigate to Selling page
  - Fill selling request form
  - Check if WhatsApp confirmation received
  - Verify request appears in list

✅ Rice Ordering
  - Login as user
  - Navigate to Marketplace
  - Select mill and rice type
  - Place order
  - Check if WhatsApp confirmation received
  - Verify order appears in list
```

---

## 📚 Example API Calls (Using Postman/Curl)

### Register User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "farm_user_123",
    "phone": "94712345678",
    "password": "StrongPass123"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "94712345678",
    "password": "StrongPass123"
  }'
```

### Create Booking
```bash
curl -X POST http://localhost:8080/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "userId": 1,
    "machineType": "tractor",
    "bookingDate": "2024-06-20",
    "duration": 3,
    "location": "Colombo",
    "cost": 1500
  }'
```

---

## 🐛 Troubleshooting

### Backend Issues

**Error: Port 8080 already in use**
```bash
# Find and kill process on port 8080
# Windows:
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :8080
kill -9 <PID>
```

**Error: Cannot connect to MySQL**
```bash
# Check MySQL is running
# Windows: Look for MySQL service in Services
# Mac: brew services list
# Linux: sudo service mysql status

# Check credentials in .env file
# Make sure database exists: CREATE DATABASE farmconnect;
```

**Error: WhatsApp QR code not showing**
```bash
# Clear WhatsApp session
rm -rf backend/.wwebjs_auth

# Restart backend
npm start

# Scan new QR code immediately
```

### Frontend Issues

**Error: Cannot connect to backend**
- Check backend is running on port 8080
- Check `.env` file has correct API_URL
- Check CORS is enabled in Express backend

**Error: Login not working**
- Clear localStorage: `localStorage.clear()`
- Refresh page
- Make sure backend MySQL is running

---

## 📞 Support & Contact

For issues, questions, or improvements:
1. Check the database logs
2. Check backend server logs (terminal)
3. Check browser console (F12 → Console tab)
4. Verify all connections (MySQL, WhatsApp, network)

---

## 📄 License

This project is for educational purposes. Feel free to modify and use for your learning.

---

## ✅ Checklist Before Submission

- [ ] Backend running on port 8080
- [ ] Frontend running on port 3000
- [ ] MySQL database created and populated
- [ ] All .env files configured
- [ ] WhatsApp QR code scanned and authenticated
- [ ] Can register a new user
- [ ] Can login with credentials
- [ ] Can create a booking
- [ ] Can submit selling request
- [ ] Can place an order
- [ ] WhatsApp messages being sent for each action
- [ ] All features tested and working
- [ ] Code comments added
- [ ] README.md reviewed

---

**Happy Farming! 🌾🚜**
