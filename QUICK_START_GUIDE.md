# 🌿 FarmConnect - Quick Start Guide

A complete agricultural platform for equipment booking, paddy selling, and rice marketplace with WhatsApp integration.

---

## 🚀 Quick Start (5 Minutes)

### Terminal 1: Start Backend
```bash
cd "C:\Users\THARINDU\Desktop\project\new fixed\backend"
npm install          # First time only
npm start

# Expected: 🚀 Server → http://localhost:8080
# Observe: QR Code displayed (scan with WhatsApp)
```

### Terminal 2: Start Frontend
```bash
cd "C:\Users\THARINDU\Desktop\project\new fixed\frontend"
npm install          # First time only
npm start

# Opens: http://localhost:3000 automatically
```

### MySQL Database (Run Once)
```bash
# In MySQL client:
CREATE DATABASE farmconnect;
SOURCE "C:\Users\THARINDU\Desktop\project\new fixed\backend\COMPLETE_FIXED_DATABASE.sql";
```

**That's it! Application is running.** ✅

---

## 📱 WhatsApp Setup (Important!)

1. **Backend starts** → Shows QR code in terminal
2. **Scan QR** with your phone's WhatsApp
3. **Wait** for "✅ WhatsApp service initialized"
4. **Done!** Now messages will be sent automatically

Without scanning QR: WhatsApp features won't work.

---

## 🎯 Test the Application

### 1. Register
- Go to http://localhost:3000
- Click "Sign Up"
- Enter: username, phone (94XXXXXXXXX), password
- ✅ WhatsApp welcome message received

### 2. Login
- Click "Sign In"
- Enter phone and password
- ✅ WhatsApp login confirmation received

### 3. Try Features
- **Booking**: 🚜 Book Equipment → Select machine & date
- **Selling**: 🌾 Sell Paddy → Submit your paddy details
- **Marketplace**: 🛒 Rice Marketplace → Place order from mills

All actions send WhatsApp confirmations! 📱

---

## 📁 Updated Component Files

These new files integrate with backend and WhatsApp:

```
NEW Frontend Components:
✅ Account_sign_up_new.js        - Registration form
✅ Account_sign_in_new.js         - Login form
✅ BookingPage_new.js             - Equipment booking
✅ Selling_new.js                 - Paddy selling
✅ RiceMarketplace_new.js         - Rice ordering

NEW Services:
✅ apiService.js                  - API client with all endpoints

NEW Documentation:
✅ COMPLETE_SETUP_GUIDE.md        - Full setup guide
✅ QUICK_START_GUIDE.md           - This file
```

---

## .env Files (Configure These)

### Backend: backend/.env
```
PORT=8080
JWT_SECRET=your_secret_key_here
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=farmconnect
```

### Frontend: frontend/.env
```
REACT_APP_API_URL=http://localhost:8080/api
```

---

## 🔑 Key Features

| Feature | Status | How It Works |
|---------|--------|-------------|
| 📱 User Auth | ✅ Working | Register → Get JWT token → Login |
| 🚜 Booking | ✅ With WhatsApp | Select machine → Book → Get confirmation |
| 🌾 Selling | ✅ With WhatsApp | Submit paddy → Get confirmation |
| 🛒 Marketplace | ✅ With WhatsApp | Select mill → Order → Get confirmation |
| 📱 WhatsApp | ✅ Integrated | Scan QR → Auto messages on every action |
| 🔐 Security | ✅ Encrypted | Password hashing + JWT tokens |

---

## 🐛 Common Issues & Fixes

| Problem | Solution |
|---------|----------|
| Port 8080 already in use | Kill process: `taskkill /PID` or restart computer |
| Cannot connect to MySQL | Check MySQL is running, credentials match in .env |
| WhatsApp not sending messages | Scan QR code in terminal, wait for "initialized" message |
| Login fails | Clear browser console errors, check .env JWT_SECRET |
| Frontend shows 404 | Make sure backend is running on 8080 |

---

## 📊 Architecture Overview

```
User's Browser (React Frontend)
       ↓
API Calls (Axios)
       ↓
Node.js Backend (Express)
       ↓
    ┌──────────────────┐
    │                  │
MySQL Database    WhatsApp Web
    │                  │
  Stores data     Sends messages
```

**Flow Example: User Places Order**
1. User fills order form in React
2. Frontend sends POST to `/api/order`
3. Backend receives, validates, saves to MySQL
4. Backend sends WhatsApp message to user
5. User sees confirmation in browser + WhatsApp

---

## 📞 API Endpoints Reference

### Authentication
- `POST /api/auth/register` - Create account (sends WhatsApp welcome)
- `POST /api/auth/login` - Login (sends WhatsApp confirmation)

### Bookings
- `POST /api/bookings` - Create booking (sends WhatsApp)
- `GET /api/bookings/user/:id` - Get user's bookings

### Selling
- `POST /api/sell-request` - Submit paddy (sends WhatsApp)
- `GET /api/sell-requests/user/:id` - Get user's requests

### Orders
- `POST /api/order` - Place rice order (sends WhatsApp)
- `GET /api/orders/user/:id` - Get user's orders

Full API docs: See `COMPLETE_SETUP_GUIDE.md`

---

## 💡 Pro Tips

1. **Testing WhatsApp**: Use the phone number you registered with
2. **Multiple Users**: Register different numbers to test multi-user features
3. **Database**: Check MySQL directly: `SELECT * FROM users;`
4. **Logs**: Check browser console (F12) and terminal for errors
5. **Token Storage**: Tokens saved in localStorage automatically
6. **Images**: Upload endpoints available in `/uploads` folder

---

## 🎓 University Project Demo

This application demonstrates:
- ✅ Full-stack web development
- ✅ Database design (MySQL)
- ✅ Authentication (JWT)
- ✅ API development (Express)
- ✅ Frontend (React)
- ✅ Real-time notifications (WhatsApp)
- ✅ Security best practices
- ✅ MVC architecture
- ✅ Error handling
- ✅ Production-ready code

**Perfect for:**
- Final year project
- Software engineering demo
- Full-stack portfolio
- Learning modern web development

---

## 📚 Default Test Credentials

After running: `npm run init` or `npm run seed` in backend:

```
Farmer:
- Phone: 0712345678
- Password: password123

Second Farmer:
- Phone: 0787654321
- Password: password123

Admin:
- Username: admin
- Password: admin123
```

---

## ✨ Next Steps

1. **Get it running** (follow Quick Start)
2. **Test each feature** (use checklist in COMPLETE_SETUP_GUIDE.md)
3. **Customize branding** (update colors, text, logos)
4. **Add more features** (based on requirements)
5. **Deploy** (Heroku, Vercel, AWS - see guide)

---

## 📖 Additional Resources

- **Complete Setup**: `COMPLETE_SETUP_GUIDE.md`
- **Database Setup**: `backend/DATABASE_SETUP_GUIDE.md`
- **Backend Code**: `backend/README.md`
- **Implementation Examples**: `backend/IMPLEMENTATION_EXAMPLE.js`

---

## 🎉 You're All Set!

Your agricultural platform is ready. Farmers can now:
- 📅 Book equipment instantly
- 🌾 Sell paddy at market rates
- 🛒 Order rice from mills
- 📱 Get real-time WhatsApp updates

**Questions?** Check the full setup guide or explore the code - it's well-commented!

**Happy Coding! 🚜🌾**

---

*Last Updated: June 2024*
*Version: 2.0 - Production Ready*
