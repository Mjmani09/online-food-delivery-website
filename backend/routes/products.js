const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all products with optional restaurant filters
router.get('/', (req, res) => {
  const { cuisine, minRating, maxDeliveryTime } = req.query;
  
  let query = `
    SELECT p.*, r.name as restaurant_name, r.cuisine, r.rating, r.delivery_time
    FROM products p
    LEFT JOIN restaurants r ON p.restaurant_id = r.id
    WHERE 1=1
  `;
  const params = [];

  // Only apply filters if they are specified
  if (cuisine && cuisine !== 'all' && cuisine !== '') {
    query += ' AND r.cuisine = ?';
    params.push(cuisine);
  }

  if (minRating && minRating !== '') {
    query += ' AND (r.rating >= ? OR r.rating IS NULL)';
    params.push(parseFloat(minRating));
  }

  if (maxDeliveryTime && maxDeliveryTime !== '') {
    query += ' AND (r.delivery_time <= ? OR r.delivery_time IS NULL)';
    params.push(parseInt(maxDeliveryTime));
  }

  query += ' ORDER BY p.id';

  db.all(query, params, (err, products) => {
    if (err) {
      console.error('Error fetching products:', err);
      return res.status(500).json({ error: 'Error fetching products', details: err.message });
    }
    
    if (!products || products.length === 0) {
      console.log('No products found. Database might need initialization.');
    }
    
    // Format price as string with $ sign for frontend compatibility
    const formattedProducts = products.map(product => ({
      id: product.id,
      name: product.name,
      price: `$${product.price.toFixed(2)}`,
      image: product.image,
      description: product.description,
      restaurant: product.restaurant_id ? {
        id: product.restaurant_id,
        name: product.restaurant_name,
        cuisine: product.cuisine,
        rating: product.rating,
        delivery_time: product.delivery_time
      } : null
    }));
    
    res.json(formattedProducts);
  });
});

// Get single product
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM products WHERE id = ?', [id], (err, product) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching product' });
    }
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    product.price = `$${product.price.toFixed(2)}`;
    res.json(product);
  });
});

module.exports = router;
