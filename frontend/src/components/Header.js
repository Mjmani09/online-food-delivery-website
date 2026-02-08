import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { openCart } = useCart();
  const navigate = useNavigate();

  const handleSignIn = () => {
    navigate('/login');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header>
      <nav className="navbar flex between wrapper">
        <Link to="/" className="logo">
          MAMMA <span>Foodies</span>
        </Link>

        <ul className="navlist flex gap-3">
          <li><Link to="/">Home</Link></li>
          <li><a href="#menu">Menu</a></li>
          <li><a href="#services">Services</a></li>
          <li><a href="#about">About us</a></li>
          <li><a href="#contact">Contact us</a></li>
        </ul>

        <div className="Desk-action flex gap-2">
          <a 
            href="#cart" 
            className="cart-icon"
            onClick={(e) => {
              e.preventDefault();
              openCart();
            }}
          >
            <i className="fa-solid fa-bag-shopping"></i>
            <span className="cart-value">0</span>
          </a>
          {user ? (
            <button className="btn" onClick={handleLogout}>
              Logout
              <i className="fa-solid fa-arrow-right-from-bracket"></i>
            </button>
          ) : (
            <button className="btn" onClick={handleSignIn}>
              Sign in
              <i className="fa-solid fa-arrow-right-to-bracket"></i>
            </button>
          )}
          <button
            className="hamburger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <i className="fa-solid fa-bars"></i>
          </button>
        </div>

        <ul className={`mobile-menu ${mobileMenuOpen ? 'mobile-menu-active' : ''}`}>
          <li><Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link></li>
          <li><a href="#menu" onClick={() => setMobileMenuOpen(false)}>Menu</a></li>
          <li><a href="#services" onClick={() => setMobileMenuOpen(false)}>Services</a></li>
          <li><a href="#about" onClick={() => setMobileMenuOpen(false)}>About us</a></li>
          <li><a href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact us</a></li>
          <li>
            {user ? (
              <button className="btn" onClick={handleLogout}>
                Logout
                <i className="fa-solid fa-arrow-right-from-bracket"></i>
              </button>
            ) : (
              <button className="btn" onClick={handleSignIn}>
                Sign in
                <i className="fa-solid fa-arrow-right-to-bracket"></i>
              </button>
            )}
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;
