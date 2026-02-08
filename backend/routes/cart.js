const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const db = require('../database/db');

// Get user's cart
router.get('/', authenticateToken, (req, res) => {
  const userId = req.user.id;

  db.all(
    `SELECT c.*, p.name, p.price, p.image 
     FROM cart c 
     JOIN products p ON c.product_id = p.id 
     WHERE c.user_id = ?`,
    [userId],
    (err, items) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching cart' });
      }

      const formattedItems = items.map(item => ({
        id: item.product_id,
        name: item.name,
        price: `$${item.price.toFixed(2)}`,
        image: item.image,
        quantity: item.quantity
      }));

      res.json(formattedItems);
    }
  );
});

// Add to cart
router.post('/add', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    return res.status(400).json({ error: 'Product ID is required' });
  }

  // Check if item already in cart
  db.get(
    'SELECT * FROM cart WHERE user_id = ? AND product_id = ?',
    [userId, productId],
    (err, existingItem) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (existingItem) {
        // Update quantity
        const newQuantity = existingItem.quantity + quantity;
        db.run(
          'UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?',
          [newQuantity, userId, productId],
          (err) => {
            if (err) {
              return res.status(500).json({ error: 'Error updating cart' });
            }
            res.json({ message: 'Cart updated successfully' });
          }
        );
      } else {
        // Insert new item
        db.run(
          'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
          [userId, productId, quantity],
          (err) => {
            if (err) {
              return res.status(500).json({ error: 'Error adding to cart' });
            }
            res.json({ message: 'Item added to cart successfully' });
          }
        );
      }
    }
  );
});

// Update cart item quantity
router.put('/update', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { productId, quantity } = req.body;

  if (!productId || !quantity || quantity < 1) {
    return res.status(400).json({ error: 'Product ID and valid quantity are required' });
  }

  db.run(
    'UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?',
    [quantity, userId, productId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error updating cart' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Item not found in cart' });
      }

      res.json({ message: 'Cart updated successfully' });
    }
  );
});

// Remove from cart
router.delete('/remove/:productId', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { productId } = req.params;

  db.run(
    'DELETE FROM cart WHERE user_id = ? AND product_id = ?',
    [userId, productId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error removing from cart' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Item not found in cart' });
      }

      res.json({ message: 'Item removed from cart successfully' });
    }
  );
});

// Clear cart
router.delete('/clear', authenticateToken, (req, res) => {
  const userId = req.user.id;

  db.run('DELETE FROM cart WHERE user_id = ?', [userId], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error clearing cart' });
    }
    res.json({ message: 'Cart cleared successfully' });
  });
});

module.exports = router;
