# Database Reset Instructions

If you're seeing "No products found" or "No cuisines available", the database might need to be reset.

## Option 1: Delete Database File (Recommended)

1. Stop the backend server
2. Delete the file: `backend/database/food_delivery.db`
3. Restart the backend server
4. The database will be automatically recreated with default data

## Option 2: Use Reset API Endpoint

1. Make sure backend server is running
2. Send a POST request to: `http://localhost:5000/api/init/reset`
3. This will reset and populate the database with default data

You can use:
- Postman
- curl: `curl -X POST http://localhost:5000/api/init/reset`
- Browser console: 
  ```javascript
  fetch('http://localhost:5000/api/init/reset', { method: 'POST' })
    .then(r => r.json())
    .then(console.log)
  ```

## Default Data

After reset, you'll have:
- 7 Restaurants (Burger King, Pizza Palace, etc.)
- 7 Products linked to restaurants
- 4 Cuisine types: American, Italian, Indian, Fast Food
