const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const db = require('../database/db');

// Create order
router.post('/create', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { paymentMethod = 'cash_on_delivery' } = req.body;

  // Validate payment method
  const validPaymentMethods = ['cash_on_delivery', 'upi', 'credit_card', 'debit_card', 'wallet'];
  if (!validPaymentMethods.includes(paymentMethod)) {
    return res.status(400).json({ error: 'Invalid payment method' });
  }

  // Get cart items
  db.all(
    `SELECT c.*, p.price 
     FROM cart c 
     JOIN products p ON c.product_id = p.id 
     WHERE c.user_id = ?`,
    [userId],
    (err, cartItems) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching cart' });
      }

      if (cartItems.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
      }

      // Calculate total
      const totalAmount = cartItems.reduce((sum, item) => {
        return sum + (item.price * item.quantity);
      }, 0);

      // Create order
      db.run(
        'INSERT INTO orders (user_id, total_amount, status, payment_method) VALUES (?, ?, ?, ?)',
        [userId, totalAmount, 'pending', paymentMethod],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Error creating order' });
          }

          const orderId = this.lastID;

          // Insert order items
          const stmt = db.prepare(
            'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)'
          );

          cartItems.forEach(item => {
            stmt.run(orderId, item.product_id, item.quantity, item.price);
          });

          stmt.finalize((err) => {
            if (err) {
              return res.status(500).json({ error: 'Error creating order items' });
            }

            // Clear cart
            db.run('DELETE FROM cart WHERE user_id = ?', [userId], (err) => {
              if (err) {
                console.error('Error clearing cart:', err);
              }

              res.status(201).json({
                message: 'Order created successfully',
                orderId,
                totalAmount: totalAmount.toFixed(2),
                paymentMethod
              });
            });
          });
        }
      );
    }
  );
});

// Get user's orders
router.get('/', authenticateToken, (req, res) => {
  const userId = req.user.id;

  db.all(
    `SELECT o.*, 
            GROUP_CONCAT(oi.product_id || ':' || oi.quantity || ':' || oi.price) as items
     FROM orders o
     LEFT JOIN order_items oi ON o.id = oi.order_id
     WHERE o.user_id = ?
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [userId],
    (err, orders) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching orders' });
      }

      res.json(orders);
    }
  );
});

// Get single order
router.get('/:orderId', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { orderId } = req.params;

  db.get(
    `SELECT o.* FROM orders o WHERE o.id = ? AND o.user_id = ?`,
    [orderId, userId],
    (err, order) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching order' });
      }

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Get order items
      db.all(
        `SELECT oi.*, p.name, p.image 
         FROM order_items oi 
         JOIN products p ON oi.product_id = p.id 
         WHERE oi.order_id = ?`,
        [orderId],
        (err, items) => {
          if (err) {
            return res.status(500).json({ error: 'Error fetching order items' });
          }

          res.json({ ...order, items });
        }
      );
    }
  );
});

module.exports = router;
