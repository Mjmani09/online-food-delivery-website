# Food Delivery Website

A full-stack food delivery website built with React 18, Node.js, Express.js, and SQLite.

## Tech Stack

### Frontend
- React 18
- React Router DOM
- Axios
- CSS3

### Backend
- Node.js
- Express.js
- SQLite3
- bcryptjs (password hashing)
- jsonwebtoken (JWT authentication)
- dotenv

### Development Tools
- concurrently (run frontend and backend together)
- react-scripts (Create React App)

## Features

- User authentication (Register/Login) with JWT
- Product listing from database
- Shopping cart functionality
- Order management
- Responsive design for all devices
- Secure password hashing with bcryptjs
- API key verification support

## Installation

1. Install all dependencies:
```bash
npm run install-all
```

Or install separately:
```bash
# Root dependencies
npm install

# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

2. Set up environment variables (Optional):

Create a `backend/.env` file (optional - defaults will be auto-generated):
```
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
API_KEY=your_api_key_for_verification
```

**Note:** If you don't create a `.env` file, the server will automatically generate random API keys and JWT secrets on startup. For production, you should set these manually.

3. Copy images to frontend public folder:
```bash
# Copy the images folder to frontend/public/
cp -r images frontend/public/
```

## Running the Application

### Development Mode (Frontend + Backend together)
```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend React app on http://localhost:3000

### Run Separately

**Backend only:**
```bash
npm run server
# or
cd backend
npm start
```

**Frontend only:**
```bash
npm run client
# or
cd frontend
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product

### Cart (Requires Authentication)
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update cart item quantity
- `DELETE /api/cart/remove/:productId` - Remove item from cart
- `DELETE /api/cart/clear` - Clear cart

### Orders (Requires Authentication)
- `POST /api/orders/create` - Create new order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:orderId` - Get single order

## Database Schema

The SQLite database is automatically created with the following tables:
- `users` - User accounts
- `products` - Food products
- `cart` - Shopping cart items
- `orders` - Order records
- `order_items` - Order line items

Default products are automatically inserted on first run.

## Project Structure

```
food-delivery-website/
├── backend/
│   ├── database/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   └── orders.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── images/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── package.json
```

## Usage

1. Start the application using `npm run dev`
2. Open http://localhost:3000 in your browser
3. Register a new account or login
4. Browse products and add them to cart
5. Checkout to place an order

## Notes

- The database file is created automatically in `backend/database/food_delivery.db`
- JWT tokens expire after 7 days
- Passwords are hashed using bcryptjs with 10 salt rounds
- The UI/UX has been preserved from the original design
# online-food-delivery-website
