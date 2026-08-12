import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useOrderWindow } from '../../context/useOrderWindow';
import {
  FiShoppingCart, FiUser, FiMenu, FiX,
  FiHome, FiShoppingBag, FiPackage, FiLogOut,
  FiMessageSquare, FiHelpCircle, FiSettings, FiChevronDown
} from 'react-icons/fi';
import './CustomerLayout.css';

export default function CustomerLayout() {
  const { user, logout, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const { isOpen, timeLeft } = useOrderWindow();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  /* Scroll detection for navbar compression */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Close dropdown on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* Close mobile menu on route change */
  useEffect(() => { setMenuOpen(false); setUserMenuOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path;

  return (
    <div className="customer-layout">
      {/* Order Window Banner */}
      <div className={`order-banner ${isOpen ? 'banner-open' : 'banner-closed'}`}>
        <span className="banner-tag">
          <span className={`banner-dot ${isOpen ? 'open' : 'closed'}`} />
          Order window: <strong>{isOpen ? 'Open' : 'Closed'}</strong>
        </span>
        <span className="banner-sep">|</span>
        <span className="banner-tag">{timeLeft}</span>
        <span className="banner-sep">|</span>
        <span className="banner-tag">🚚 Delivery: <strong>6:00 – 9:00 AM</strong></span>
      </div>

      {/* Navbar */}
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`} role="banner">
        <div className="sf-container navbar-inner">
          {/* Logo */}
          <Link to="/" className="navbar-logo" aria-label="SadaFresh — Home">
            <div className="logo-mark" aria-hidden="true">🌿</div>
            <span className="logo-text">Sada<span>Fresh</span></span>
          </Link>

          {/* Desktop Nav */}
          <nav className="navbar-links" aria-label="Main navigation">
            <Link to="/"     className={`nav-link ${isActive('/')     ? 'active' : ''}`}>Home</Link>
            <Link to="/shop" className={`nav-link ${isActive('/shop') ? 'active' : ''}`}>Shop</Link>
            {user && (
              <Link to="/orders" className={`nav-link ${isActive('/orders') ? 'active' : ''}`}>Orders</Link>
            )}
          </nav>

          {/* Right actions */}
          <div className="navbar-actions">
            <Link to="/cart" className="cart-btn" aria-label={`Cart, ${totalItems} items`}>
              <FiShoppingCart size={19} />
              {totalItems > 0 && (
                <span className="cart-badge" aria-hidden="true">{totalItems}</span>
              )}
            </Link>

            {user ? (
              <div className="user-menu-wrap" ref={dropdownRef}>
                <button
                  className="user-btn"
                  onClick={() => setUserMenuOpen(v => !v)}
                  aria-haspopup="true"
                  aria-expanded={userMenuOpen}
                >
                  <span className="user-avatar" aria-hidden="true">
                    {user.name?.[0]?.toUpperCase()}
                  </span>
                  <span className="user-name">{user.name.split(' ')[0]}</span>
                  <FiChevronDown size={14} style={{ opacity: 0.6, marginLeft: 2 }} />
                </button>

                {userMenuOpen && (
                  <div className="user-dropdown" role="menu">
                    <div className="user-dropdown-header">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </div>
                    <Link to="/profile"  className="dropdown-item" role="menuitem"><FiUser size={15} /> Profile</Link>
                    <Link to="/orders"   className="dropdown-item" role="menuitem"><FiPackage size={15} /> My Orders</Link>
                    <Link to="/feedback" className="dropdown-item" role="menuitem"><FiMessageSquare size={15} /> Feedback</Link>
                    <Link to="/support"  className="dropdown-item" role="menuitem"><FiHelpCircle size={15} /> Support</Link>
                    {isAdmin() && (
                      <Link to="/admin" className="dropdown-item dropdown-item-admin" role="menuitem">
                        <FiSettings size={15} /> Admin Panel
                      </Link>
                    )}
                    <button className="dropdown-item dropdown-item-logout" onClick={handleLogout} role="menuitem">
                      <FiLogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login"    className="btn btn-ghost btn-sm">Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
              </div>
            )}

            <button
              className="mobile-menu-btn"
              onClick={() => setMenuOpen(v => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <nav className="mobile-menu" aria-label="Mobile navigation">
            <Link to="/"     className={`mobile-link ${isActive('/')     ? 'active-mobile' : ''}`}>
              <FiHome size={17} /> Home
            </Link>
            <Link to="/shop" className={`mobile-link ${isActive('/shop') ? 'active-mobile' : ''}`}>
              <FiShoppingBag size={17} /> Shop
            </Link>
            <Link to="/cart" className="mobile-link">
              <FiShoppingCart size={17} /> Cart {totalItems > 0 && `(${totalItems})`}
            </Link>
            {user ? (
              <>
                <Link to="/orders"   className="mobile-link"><FiPackage size={17} /> My Orders</Link>
                <Link to="/profile"  className="mobile-link"><FiUser size={17} /> Profile</Link>
                <Link to="/feedback" className="mobile-link"><FiMessageSquare size={17} /> Feedback</Link>
                <Link to="/support"  className="mobile-link"><FiHelpCircle size={17} /> Support</Link>
                {isAdmin() && (
                  <Link to="/admin" className="mobile-link"><FiSettings size={17} /> Admin</Link>
                )}
                <button className="mobile-link mobile-logout" onClick={handleLogout}>
                  <FiLogOut size={17} /> Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login"    className="mobile-link">Login</Link>
                <Link to="/register" className="mobile-link">Create Account</Link>
              </>
            )}
          </nav>
        )}
      </header>

      {/* Page content */}
      <main className="main-content" id="main-content">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="footer" role="contentinfo">
        <div className="sf-container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-logo">
                <div className="footer-logo-mark">🌿</div>
                SadaFresh
              </div>
              <p>Farm-fresh vegetables, fruits, and everyday essentials delivered to your door every morning.</p>
              <p className="footer-tagline">"Order today. Fresh tomorrow morning."</p>
            </div>

            <div className="footer-col">
              <h4>Shop</h4>
              <Link to="/shop">All Products</Link>
              <Link to="/shop?category=1">Vegetables</Link>
              <Link to="/shop?category=2">Fruits</Link>
              <Link to="/shop?category=3">Dairy</Link>
            </div>

            <div className="footer-col">
              <h4>Account</h4>
              <Link to="/orders">My Orders</Link>
              <Link to="/profile">Profile</Link>
              <Link to="/feedback">Feedback</Link>
              <Link to="/support">Support</Link>
            </div>

            <div className="footer-col">
              <h4>Our Promise</h4>
              <span>Sourced fresh after order</span>
              <span>Quality checked before packing</span>
              <span>Morning delivery 6–9 AM</span>
              <span>Honest, daily pricing</span>
              <span className="footer-note">📍 Salt Lake & New Town, Kolkata</span>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} SadaFresh. Built with care for Kolkata families.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
