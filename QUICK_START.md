# Quick Start Guide

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn

## Installation & Setup

1. **Install all dependencies:**
   ```bash
   npm run install-all
   ```

2. **Create backend environment file (Optional):**
   Create `backend/.env` with the following content (optional - defaults will be auto-generated):
   ```
   PORT=5000
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   API_KEY=your_api_key_for_verification
   ```
   
   **Note:** If you skip this step, the server will automatically generate random keys on startup.

3. **Copy images folder:**
   ```bash
   # Windows PowerShell
   Copy-Item -Path "images" -Destination "frontend\public\images" -Recurse -Force
   
   # Linux/Mac
   cp -r images frontend/public/
   ```

4. **Start the application:**
   ```bash
   npm run dev
   ```

   This starts both frontend (http://localhost:3000) and backend (http://localhost:5000)

## Usage

1. Open http://localhost:3000 in your browser
2. Click "Sign in" to register a new account
3. After registration/login, browse products
4. Add items to cart (requires login)
5. Click cart icon to view cart
6. Click "Check out" to place an order

## Features

✅ User Authentication (JWT)
✅ Product Catalog
✅ Shopping Cart
✅ Order Management
✅ Responsive Design
✅ SQLite Database
✅ Secure Password Hashing

## Troubleshooting

- **Port already in use:**** Change PORT in backend/.env
- **Images not showing:** Make sure images folder is copied to frontend/public/
- **Database errors:** Delete backend/database/food_delivery.db and restart server
- **CORS errors:** Ensure backend server is running on port 5000
