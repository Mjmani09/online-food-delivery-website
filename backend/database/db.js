const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { getFoodImage } = require('../utils/foodImageService');

const dbPath = path.join(__dirname, 'food_delivery.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    initializeDatabase();
  }
});

function initializeDatabase() {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Restaurants table
  db.run(`CREATE TABLE IF NOT EXISTS restaurants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    cuisine TEXT NOT NULL,
    rating REAL DEFAULT 0,
    delivery_time INTEGER DEFAULT 30,
    image TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (err) {
      console.error('Error creating restaurants table:', err);
      return;
    }
    
    // Insert default restaurants if table is empty
    db.get('SELECT COUNT(*) as count FROM restaurants', (err, row) => {
      if (err) {
        console.error('Error checking restaurants:', err);
        initializeProducts();
        return;
      }
      if (row.count === 0) {
        const defaultRestaurants = [
          // American restaurants
          { name: 'Burger King', cuisine: 'American', rating: 4.5, delivery_time: 25 },
          { name: 'Subway Delight', cuisine: 'American', rating: 4.4, delivery_time: 25 },
          { name: 'BBQ House', cuisine: 'American', rating: 4.6, delivery_time: 30 },
          { name: 'Steak House', cuisine: 'American', rating: 4.7, delivery_time: 35 },
          // Italian restaurants
          { name: 'Pizza Palace', cuisine: 'Italian', rating: 4.8, delivery_time: 30 },
          { name: 'Italian Bistro', cuisine: 'Italian', rating: 4.7, delivery_time: 35 },
          { name: 'Pasta Corner', cuisine: 'Italian', rating: 4.5, delivery_time: 30 },
          { name: 'Roma Italian', cuisine: 'Italian', rating: 4.6, delivery_time: 28 },
          // Indian restaurants
          { name: 'Roll House', cuisine: 'Indian', rating: 4.6, delivery_time: 15 },
          { name: 'Taj Mahal', cuisine: 'Indian', rating: 4.8, delivery_time: 20 },
          { name: 'Spice Garden', cuisine: 'Indian', rating: 4.5, delivery_time: 25 },
          { name: 'Curry Express', cuisine: 'Indian', rating: 4.7, delivery_time: 18 },
          // Fast Food restaurants
          { name: 'Chicken Express', cuisine: 'Fast Food', rating: 4.3, delivery_time: 20 },
          { name: 'Quick Bites', cuisine: 'Fast Food', rating: 4.4, delivery_time: 15 },
          { name: 'Fast & Fresh', cuisine: 'Fast Food', rating: 4.5, delivery_time: 18 },
          { name: 'Snack Bar', cuisine: 'Fast Food', rating: 4.2, delivery_time: 12 }
        ];
        
        const stmt = db.prepare('INSERT INTO restaurants (name, cuisine, rating, delivery_time) VALUES (?, ?, ?, ?)');
        defaultRestaurants.forEach(restaurant => {
          stmt.run(restaurant.name, restaurant.cuisine, restaurant.rating, restaurant.delivery_time);
        });
        stmt.finalize((err) => {
          if (err) {
            console.error('Error inserting restaurants:', err);
          } else {
            console.log('Default restaurants inserted.');
          }
          // Initialize products after restaurants are inserted
          initializeProducts();
        });
      } else {
        // Restaurants already exist, initialize products
        initializeProducts();
      }
    });
  });

  // Products table initialization function
  function initializeProducts() {
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT NOT NULL,
      description TEXT,
      restaurant_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
    )`, (err) => {
      if (err) {
        console.error('Error creating products table:', err);
        return;
      }
      
      // Insert default products if table is empty
      db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
        if (err) {
          console.error('Error checking products:', err);
          return;
        }
        if (row.count === 0) {
          // Get restaurant IDs first
          db.all('SELECT id, name FROM restaurants', (err, restaurants) => {
            if (err) {
              console.error('Error fetching restaurants:', err);
              return;
            }
            
            if (restaurants.length === 0) {
              console.log('No restaurants found, products will be created without restaurant links.');
            }
            
            const restaurantMap = {};
            restaurants.forEach(r => {
              restaurantMap[r.name] = r.id;
            });
            
            // Get restaurant cuisine for image generation
            const restaurantCuisineMap = {};
            restaurants.forEach(r => {
              restaurantCuisineMap[r.name] = r.cuisine;
            });
            
            const defaultProducts = [
              // American Cuisine (10 items)
              { name: 'Double Beef Burger', price: 9.67, restaurant: 'Burger King' },
              { name: 'Classic Cheeseburger', price: 8.99, restaurant: 'Burger King' },
              { name: 'BBQ Chicken Burger', price: 10.50, restaurant: 'BBQ House' },
              { name: 'Grilled Steak', price: 18.99, restaurant: 'Steak House' },
              { name: 'Sub Sandwich', price: 6.99, restaurant: 'Subway Delight' },
              { name: 'Turkey Club Sandwich', price: 8.50, restaurant: 'Subway Delight' },
              { name: 'BBQ Ribs', price: 15.99, restaurant: 'BBQ House' },
              { name: 'Chicken Wings', price: 12.99, restaurant: 'BBQ House' },
              { name: 'Filet Mignon', price: 22.99, restaurant: 'Steak House' },
              { name: 'Caesar Salad', price: 9.99, restaurant: 'Subway Delight' },
              
              // Italian Cuisine (10 items)
              { name: 'Veggie Pizza', price: 10.99, restaurant: 'Pizza Palace' },
              { name: 'Margherita Pizza', price: 11.50, restaurant: 'Pizza Palace' },
              { name: 'Pepperoni Pizza', price: 12.99, restaurant: 'Pizza Palace' },
              { name: 'Chicken Lasagna', price: 16.45, restaurant: 'Italian Bistro' },
              { name: 'Italian Spaghetti', price: 7.65, restaurant: 'Pasta Corner' },
              { name: 'Fettuccine Alfredo', price: 13.99, restaurant: 'Pasta Corner' },
              { name: 'Chicken Parmesan', price: 14.99, restaurant: 'Italian Bistro' },
              { name: 'Ravioli', price: 12.50, restaurant: 'Roma Italian' },
              { name: 'Carbonara', price: 13.50, restaurant: 'Roma Italian' },
              { name: 'Tiramisu', price: 6.99, restaurant: 'Italian Bistro' },
              
              // Indian Cuisine (10 items)
              { name: 'Chicken Roll', price: 7.50, restaurant: 'Roll House' },
              { name: 'Butter Chicken', price: 14.99, restaurant: 'Taj Mahal' },
              { name: 'Biryani', price: 12.99, restaurant: 'Taj Mahal' },
              { name: 'Paneer Tikka', price: 10.99, restaurant: 'Spice Garden' },
              { name: 'Chicken Curry', price: 13.50, restaurant: 'Curry Express' },
              { name: 'Naan Bread', price: 3.99, restaurant: 'Roll House' },
              { name: 'Samosa', price: 4.99, restaurant: 'Roll House' },
              { name: 'Dal Makhani', price: 9.99, restaurant: 'Spice Garden' },
              { name: 'Tandoori Chicken', price: 15.99, restaurant: 'Curry Express' },
              { name: 'Palak Paneer', price: 11.99, restaurant: 'Spice Garden' },
              
              // Fast Food (10 items)
              { name: 'Fried Chicken', price: 13.45, restaurant: 'Chicken Express' },
              { name: 'Chicken Nuggets', price: 8.99, restaurant: 'Chicken Express' },
              { name: 'French Fries', price: 4.99, restaurant: 'Quick Bites' },
              { name: 'Onion Rings', price: 5.99, restaurant: 'Quick Bites' },
              { name: 'Hot Dog', price: 6.50, restaurant: 'Fast & Fresh' },
              { name: 'Chicken Wrap', price: 7.99, restaurant: 'Fast & Fresh' },
              { name: 'Fish & Chips', price: 11.99, restaurant: 'Snack Bar' },
              { name: 'Mozzarella Sticks', price: 6.99, restaurant: 'Snack Bar' },
              { name: 'Chicken Tenders', price: 9.99, restaurant: 'Chicken Express' },
              { name: 'Loaded Nachos', price: 8.99, restaurant: 'Fast & Fresh' }
            ];
            
            const stmt = db.prepare('INSERT INTO products (name, price, image, restaurant_id) VALUES (?, ?, ?, ?)');
            defaultProducts.forEach(product => {
              const restaurantId = restaurantMap[product.restaurant] || null;
              const cuisine = restaurantCuisineMap[product.restaurant] || '';
              const image = getFoodImage(product.name, cuisine);
              stmt.run(product.name, product.price, image, restaurantId);
            });
            stmt.finalize((err) => {
              if (err) {
                console.error('Error inserting products:', err);
              } else {
                console.log('Default products inserted.');
              }
            });
          });
        }
      });
    });
  }

  // Cart table
  db.run(`CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    UNIQUE(user_id, product_id)
  )`);

  // Orders table
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    payment_method TEXT DEFAULT 'cash_on_delivery',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // Order items table
  db.run(`CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  )`);
}

module.exports = db;
