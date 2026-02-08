import React from 'react';
import { useNavigate } from 'react-router-dom';

// Helper to get PNG image path from product name (preserve spaces and capitalization)
const getProductImage = (name) => `/images/${name}.png`;

const Cart = ({ cartItems, isOpen, onClose, onUpdateQuantity, onRemove, totalPrice }) => {
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (cartItems.length > 0) {
      onClose();
      navigate('/checkout');
    }
  };

  return (
    <div className={`cart-tab ${isOpen ? 'cart-tab-active' : ''}`}>
      <div className="cart-header">
        <h4>Your Cart</h4>
        <button className="cart-close-icon" onClick={onClose}>
          <i className="fa-solid fa-times"></i>
        </button>
      </div>
      <div className="cart-list">
        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <i className="fa-solid fa-cart-shopping" style={{ fontSize: '3rem', color: '#ccc', marginBottom: '1rem' }}></i>
            <p>Your cart is empty</p>
            <button className="btn" onClick={onClose} style={{ marginTop: '1rem' }}>
              Continue Shopping
            </button>
          </div>
        ) : (
          cartItems.map((item) => {
            const price = parseFloat(item.price.replace('$', ''));
            const itemTotal = price * item.quantity;

            return (
              <div key={item.id} className="item">
                <div className="item-image">
                  <img
                    src={getProductImage(item.name)}
                    alt={item.name}
                    onError={(e) => {
                      e.target.src = `https://via.placeholder.com/100x75?text=${item.name}`;
                    }}
                  />
                </div>
                <div className="item-details">
                  <h4>{item.name}</h4>
                  <p className="item-price">${price.toFixed(2)} each</p>
                  <h4 className="item-total">${itemTotal.toFixed(2)}</h4>
                </div>
                <div className="quantity-controls">
                  <button
                    className="quantity-btn minus"
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                  >
                    <i className="fa-solid fa-minus"></i>
                  </button>
                  <span className="quantity-value">{item.quantity}</span>
                  <button
                    className="quantity-btn plus"
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                  >
                    <i className="fa-solid fa-plus"></i>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
      {cartItems.length > 0 && (
        <>
          <div className="total-container">
            <h4>Total:</h4>
            <h4 className="cart-total">${totalPrice.toFixed(2)}</h4>
          </div>
          <div className="btn-container">
            <button className="btn close-btn" onClick={onClose}>
              Continue Shopping
            </button>
            <button
              className="btn check-btn"
              onClick={handleCheckout}
            >
              Proceed to Checkout
              <i className="fa-solid fa-arrow-right" style={{ marginLeft: '0.5rem' }}></i>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
