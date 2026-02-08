import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Cart from '../components/Cart';
import Swiper from '../components/Swiper';
import FilterRestaurants from '../components/FilterRestaurants';

// Helper to get PNG image path from product name (preserve spaces and capitalization)
const getProductImage = (name) => `/images/${name}.png`;

const Home = () => {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    cuisine: 'all',
    minRating: '',
    maxDeliveryTime: ''
  });
  const { token } = useAuth();
  const { cartOpen, closeCart } = useCart();

  useEffect(() => {
    fetchProducts();
    if (token) {
      fetchCart();
    }
  }, [token, filters]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.cuisine && filters.cuisine !== 'all') {
        params.append('cuisine', filters.cuisine);
      }
      if (filters.minRating) {
        params.append('minRating', filters.minRating);
      }
      if (filters.maxDeliveryTime) {
        params.append('maxDeliveryTime', filters.maxDeliveryTime);
      }
      
      const queryString = params.toString();
      const url = `http://localhost:5000/api/products${queryString ? '?' + queryString : ''}`;
      const response = await axios.get(url);
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const fetchCart = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/cart', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setCartItems(response.data);
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  const addToCart = async (product) => {
    if (!token) {
      alert('Please login to add items to cart');
      return;
    }

    try {
      await axios.post(
        'http://localhost:5000/api/cart/add',
        { productId: product.id, quantity: 1 },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      fetchCart();
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert(error.response?.data?.error || 'Failed to add to cart');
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


  const getTotalQuantity = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((sum, item) => {
      const price = parseFloat(item.price.replace('$', ''));
      return sum + (price * item.quantity);
    }, 0);
  };

  useEffect(() => {
    const cartValue = document.querySelector('.cart-value');
    if (cartValue) {
      cartValue.textContent = getTotalQuantity();
    }
  }, [cartItems]);

  return (
    <main>
      {/* Hero Section */}
      <section>
        <div className="Hero-section flex wrapper gap-4">
          <div className="content">
            <h1>
              Enjoy Your Delicious <span>Food</span>
            </h1>
            <p className="para">
              Turning hunger into happiness,
              <br />delivery at a time.
            </p>
            <div className="flex gap-2">
              <a href="#menu" className="btn">Order now</a>
              <a href="#" className="social-icon">
                <i className="fa-brands fa-x-twitter"></i>
              </a>
              <a href="#" className="social-icon">
                <i className="fa-brands fa-facebook-f"></i>
              </a>
              <a href="#" className="social-icon">
                <i className="fa-brands fa-instagram"></i>
              </a>
              <a href="#" className="social-icon">
                <i className="fa-brands fa-google-plus-g"></i>
              </a>
            </div>
          </div>
          <div className="image-container">
            <img src="/images/Delivery-boy (2).png" alt="delivery-boy" />
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services">
        <div className="wrapper p-top">
          <div className="text-content">
            <h5>Our services</h5>
            <h2>How Does it work?</h2>
          </div>
          <div className="flex mt-4 gap-4">
            <div className="service-card">
              <div className="image-container">
                <img src="/images/easy-to-order.png" alt="easy to order" />
              </div>
              <h3>Easy to Order</h3>
              <p>You only need a few steps in ordering food.</p>
            </div>
            <div className="service-card">
              <div className="image-container">
                <img src="/images/fast-delivery.png" alt="fast delivery" />
              </div>
              <h3>Fast Delivery</h3>
              <p>Delivery that is ontime even faster.</p>
            </div>
            <div className="service-card">
              <div className="image-container">
                <img src="/images/best-quality.png" alt="best quality" />
              </div>
              <h3>Best Quality</h3>
              <p>Not only fast for us in quality is also number one.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu">
        <div className="wrapper p-top">
          <div className="text-content">
            <h5>Our Menu</h5>
            <h2>The Most Popular</h2>
          </div>
          
          {/* Filter Section */}
          <FilterRestaurants onFilterChange={handleFilterChange} />
          
          {loading ? (
            <div className="text-content mt-4">
              <p>Loading products...</p>
            </div>
          ) : (
            <>
              {products.length === 0 ? (
                <div className="text-content mt-4">
                  <p>No products found matching your filters.</p>
                </div>
              ) : (
                <div className="card=list text-center flex mt-4 gap-2">
                  {products.map((product) => (
                    <div key={product.id} className="order-card">
                      <div className="card-image">
                        <img
                          src={getProductImage(product.name)}
                          alt={product.name}
                          onError={(e) => {
                            e.target.src = `https://via.placeholder.com/200x150?text=${product.name}`;
                          }}
                        />
                      </div>
                      <h4>{product.name}</h4>
                      {product.restaurant && (
                        <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.5rem' }}>
                          <span>{product.restaurant.name}</span>
                          {product.restaurant.rating && (
                            <span style={{ marginLeft: '0.5rem' }}>
                              ⭐ {product.restaurant.rating}
                            </span>
                          )}
                          {product.restaurant.delivery_time && (
                            <span style={{ marginLeft: '0.5rem' }}>
                              🚚 {product.restaurant.delivery_time} min
                            </span>
                          )}
                        </div>
                      )}
                      <h4 className="price">{product.price}</h4>
                      <button
                        className="btn card-btn"
                        onClick={() => addToCart(product)}
                      >
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Reviews Section */}
      <section id="about">
        <div className="wrapper p-top flex gap-3">
          <div className="image-container">
            <img src="/images/Delivery-boy-ph.png" alt="delivery" />
          </div>
          <div className="review-container">
            <h5>Our reviews</h5>
            <h2>What they say?</h2>
            <Swiper />
          </div>
        </div>
      </section>

      {/* App Section */}
      <section>
        <div className="wrapper p-top">
          <div className="app-container flex between">
            <div className="image-container">
              <img src="/images/mobile-app.png" alt="mobile app" />
            </div>
            <div className="content">
              <h5>Our Application</h5>
              <h2>
                Simple Way To <br />Order Your Food
              </h2>
              <p className="para">
                Discover food wherever and whenever
                <br />and get your food delivery quickly.
              </p>
              <a href="#" className="btn">Get the App</a>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section id="contact">
        <div className="wrapper p-top">
          <div className="text-content">
            <h5>Our Subscribe</h5>
            <h2>
              Subscribe To Our
              <br />
              Newsletter
            </h2>
            <p className="para m-auto">
              We recommend you to subscribe our newspaper,
              <br />
              drop your email below to get daily update about us.
            </p>
          </div>
          <div className="input-container flex m-auto mt-4">
            <input
              type="email"
              name="email"
              id="email"
              placeholder="Enter Your email address"
              autoComplete="off"
            />
            <button className="btn">Subscribe</button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer>
        <div className="footer-container">
          <div className="footer-inner gap-4">
            <div className="footer-left">
              <a href="#" className="logo">
                <span className="logo-main">MAMMA</span>
                <span className="logo-sub">Foodies</span>
                <span className="logo-emoji">🍕🍔</span>
              </a>
              <p className="footer-text">
                Turning hunger into happiness,
                <br />
                delivery at a time.
              </p>
              <div className="social-icons flex gap-2">
                <a href="#" className="social-icon">
                  <i className="fa-brands fa-x-twitter"></i>
                </a>
                <a href="#" className="social-icon">
                  <i className="fa-brands fa-facebook-f"></i>
                </a>
                <a href="#" className="social-icon">
                  <i className="fa-brands fa-instagram"></i>
                </a>
                <a href="#" className="social-icon">
                  <i className="fa-brands fa-google-plus-g"></i>
                </a>
              </div>
            </div>

            <div className="footer-links">
              <div>
                <h4>Company</h4>
                <a href="#" className="footer-link">Special</a>
                <a href="#" className="footer-link">Popular</a>
                <a href="#" className="footer-link">Category</a>
              </div>
              <div>
                <h4>Our Menu</h4>
                <a href="#" className="footer-link">Why MAMMA Foodies</a>
                <a href="#" className="footer-link">Partner With Us</a>
                <a href="#" className="footer-link">About Us</a>
                <a href="#" className="footer-link">FAQ's</a>
              </div>
              <div>
                <h4>Support</h4>
                <a href="#" className="footer-link">Account</a>
                <a href="#" className="footer-link">Support Center</a>
                <a href="#" className="footer-link">Feedback</a>
                <a href="#" className="footer-link">Contacts</a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Cart Component */}
      <Cart
        cartItems={cartItems}
        isOpen={cartOpen}
        onClose={closeCart}
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
        totalPrice={getTotalPrice()}
      />
    </main>
  );
};

export default Home;
