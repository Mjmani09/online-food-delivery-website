# Setup Instructions

## Quick Start

1. **Install Dependencies:**
   ```bash
   npm run install-all
   ```

2. **Set up Backend Environment (Optional):**
   Create `backend/.env` file with (optional - defaults will be auto-generated):
   ```
   PORT=5000
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   API_KEY=your_api_key_for_verification
   ```
   
   **Note:** If you don't create this file, random keys will be auto-generated on server startup.

3. **Copy Images:**
   ```bash
   # Windows PowerShell
   Copy-Item -Path "images" -Destination "frontend\public\images" -Recurse -Force
   
   # Linux/Mac
   cp -r images frontend/public/
   ```

4. **Run the Application:**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend: http://localhost:5000
   - Frontend: http://localhost:3000

## Manual Setup

If you prefer to set up manually:

### Backend
```bash
cd backend
npm install
npm start
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## First Run

On first run, the SQLite database will be created automatically with default products:
- Double Beef Burger - $9.67
- Veggie Pizza - $10.99
- Fried Chicken - $13.45
- Chicken Roll - $7.50
- Sub Sandwich - $6.99
- Chicken Lasagna - $16.45
- Italian Spaghetti - $7.65

## Testing

1. Register a new account at http://localhost:3000/register
2. Login at http://localhost:3000/login
3. Browse products and add to cart
4. Checkout to place an order
