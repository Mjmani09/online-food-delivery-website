import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

// Helper to get PNG image path from product name (preserve spaces and capitalization)
const getProductImage = (name) => `/images/${name}.png`;

const Checkout = () => {
  const [cartItems, setCartItems] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cash_on_delivery');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchCart();
  }, [token, navigate]);

  const fetchCart = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/cart', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setCartItems(response.data);
      if (response.data.length === 0) {
        navigate('/');
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }

    try {
      await axios.put(
        'http://localhost:5000/api/cart/update',
        { productId, quantity },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      fetchCart();
    } catch (error) {
      console.error('Error updating cart:', error);
    }
  };

  const removeFromCart = async (productId) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/cart/remove/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      fetchCart();
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const getTotalPrice = () => {
    return cartItems.reduce((sum, item) => {
      const price = parseFloat(item.price.replace('$', ''));
      return sum + (price * item.quantity);
    }, 0);
  };

  const handlePlaceOrder = async () => {
    setProcessing(true);
    try {
      const response = await axios.post(
        'http://localhost:5000/api/orders/create',
        { paymentMethod: selectedPaymentMethod },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      alert(`Order placed successfully! Order ID: ${response.data.orderId}`);
      navigate('/');
    } catch (error) {
      console.error('Error creating order:', error);
      alert(error.response?.data?.error || 'Failed to place order');
    } finally {
      setProcessing(false);
    }
  };

  const paymentMethods = [
    { value: 'cash_on_delivery', label: 'Cash on Delivery', icon: 'fa-money-bill' },
    { value: 'upi', label: 'UPI', icon: 'fa-mobile-screen' },
    { value: 'credit_card', label: 'Credit Card', icon: 'fa-credit-card' },
    { value: 'debit_card', label: 'Debit Card', icon: 'fa-credit-card' },
    { value: 'wallet', label: 'Digital Wallet', icon: 'fa-wallet' }
  ];

  if (loading) {
    return (
      <div className="checkout-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <div className="checkout-wrapper">
        <div className="checkout-header">
          <button className="back-btn" onClick={() => navigate('/')}>
            <i className="fa-solid fa-arrow-left"></i> Back
          </button>
          <h2>Checkout</h2>
        </div>

        <div className="checkout-content">
          <div className="checkout-left">
            <div className="checkout-section">
              <h3>Order Summary</h3>
              <div className="checkout-items">
                {cartItems.map((item) => {
                  const price = parseFloat(item.price.replace('$', ''));
                  const itemTotal = price * item.quantity;

                  return (
                    <div key={item.id} className="checkout-item">
                      <div className="checkout-item-image">
                        <img
                          src={getProductImage(item.name)}
                          alt={item.name}
                          onError={(e) => {
                            e.target.src = `https://via.placeholder.com/100x75?text=${item.name}`;
                          }}
                        />
                      </div>
                      <div className="checkout-item-details">
                        <h4>{item.name}</h4>
                        <p>${price.toFixed(2)} × {item.quantity}</p>
                      </div>
                      <div className="checkout-item-total">
                        ${itemTotal.toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="checkout-section">
              <h3>Payment Method</h3>
              <div className="payment-methods">
                {paymentMethods.map((method) => (
                  <div
                    key={method.value}
                    className={`payment-method ${selectedPaymentMethod === method.value ? 'selected' : ''}`}
                    onClick={() => setSelectedPaymentMethod(method.value)}
                  >
                    <input
                      type="radio"
                      id={method.value}
                      name="paymentMethod"
                      value={method.value}
                      checked={selectedPaymentMethod === method.value}
                      onChange={() => setSelectedPaymentMethod(method.value)}
                    />
                    <i className={`fa-solid ${method.icon}`}></i>
                    <label htmlFor={method.value}>{method.label}</label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="checkout-right">
            <div className="checkout-summary">
              <h3>Order Total</h3>
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>${getTotalPrice().toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Delivery Fee:</span>
                <span>Free</span>
              </div>
              <div className="summary-row total-row">
                <span>Total:</span>
                <span>${getTotalPrice().toFixed(2)}</span>
              </div>
              <button
                className="btn place-order-btn"
                onClick={handlePlaceOrder}
                disabled={processing || cartItems.length === 0}
              >
                {processing ? 'Processing...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
