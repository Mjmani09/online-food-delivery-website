const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all restaurants with optional filters
router.get('/', (req, res) => {
  const { cuisine, minRating, maxDeliveryTime } = req.query;
  
  let query = 'SELECT * FROM restaurants WHERE 1=1';
  const params = [];

  if (cuisine && cuisine !== 'all') {
    query += ' AND cuisine = ?';
    params.push(cuisine);
  }

  if (minRating) {
    query += ' AND rating >= ?';
    params.push(parseFloat(minRating));
  }

  if (maxDeliveryTime) {
    query += ' AND delivery_time <= ?';
    params.push(parseInt(maxDeliveryTime));
  }

  query += ' ORDER BY rating DESC';

  db.all(query, params, (err, restaurants) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching restaurants' });
    }
    res.json(restaurants);
  });
});

// Get unique cuisines
router.get('/cuisines', (req, res) => {
  db.all('SELECT DISTINCT cuisine FROM restaurants WHERE cuisine IS NOT NULL ORDER BY cuisine', (err, rows) => {
    if (err) {
      console.error('Error fetching cuisines:', err);
      return res.status(500).json({ error: 'Error fetching cuisines' });
    }
    const cuisines = rows.map(row => row.cuisine).filter(c => c);
    res.json(cuisines.length > 0 ? cuisines : ['American', 'Italian', 'Indian', 'Fast Food']);
  });
});

// Get single restaurant
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM restaurants WHERE id = ?', [id], (err, restaurant) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching restaurant' });
    }
    
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }
    
    res.json(restaurant);
  });
});

module.exports = router;
