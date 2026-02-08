const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { getFoodImage } = require('../utils/foodImageService');

// Initialize/reset database with default data
router.post('/reset', (req, res) => {
  // Delete existing data
  db.serialize(() => {
    db.run('DELETE FROM order_items', (err) => {
      if (err) console.error('Error deleting order_items:', err);
    });
    db.run('DELETE FROM orders', (err) => {
      if (err) console.error('Error deleting orders:', err);
    });
    db.run('DELETE FROM cart', (err) => {
      if (err) console.error('Error deleting cart:', err);
    });
    db.run('DELETE FROM products', (err) => {
      if (err) {
        console.error('Error deleting products:', err);
        return res.status(500).json({ error: 'Error resetting database' });
      }
      
      db.run('DELETE FROM restaurants', (err) => {
        if (err) {
          console.error('Error deleting restaurants:', err);
          return res.status(500).json({ error: 'Error resetting database' });
        }
        
        // Insert restaurants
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
        
        const restaurantStmt = db.prepare('INSERT INTO restaurants (name, cuisine, rating, delivery_time) VALUES (?, ?, ?, ?)');
        defaultRestaurants.forEach(restaurant => {
          restaurantStmt.run(restaurant.name, restaurant.cuisine, restaurant.rating, restaurant.delivery_time);
        });
        restaurantStmt.finalize((err) => {
          if (err) {
            console.error('Error inserting restaurants:', err);
            return res.status(500).json({ error: 'Error inserting restaurants' });
          }
          
          // Get restaurant IDs and insert products
          db.all('SELECT id, name FROM restaurants', (err, restaurants) => {
            if (err) {
              console.error('Error fetching restaurants:', err);
              return res.status(500).json({ error: 'Error fetching restaurants' });
            }
            
            const restaurantMap = {};
            const restaurantCuisineMap = {};
            restaurants.forEach(r => {
              restaurantMap[r.name] = r.id;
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
            
            const productStmt = db.prepare('INSERT INTO products (name, price, image, restaurant_id) VALUES (?, ?, ?, ?)');
            defaultProducts.forEach(product => {
              const restaurantId = restaurantMap[product.restaurant] || null;
              const cuisine = restaurantCuisineMap[product.restaurant] || '';
              const image = getFoodImage(product.name, cuisine);
              productStmt.run(product.name, product.price, image, restaurantId);
            });
            productStmt.finalize((err) => {
              if (err) {
                console.error('Error inserting products:', err);
                return res.status(500).json({ error: 'Error inserting products' });
              }
              
              res.json({ message: 'Database reset successfully', restaurants: restaurants.length, products: defaultProducts.length });
            });
          });
        });
      });
    });
  });
});

module.exports = router;
