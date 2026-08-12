import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { FiTrash2, FiPlus, FiMinus, FiShoppingBag, FiArrowRight, FiTruck } from 'react-icons/fi';
import './CartPage.css';

export default function CartPage() {
  const { items, updateQty, removeItem, clearCart, totalAmount } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isLoggedIn()) navigate('/login?next=/checkout');
    else navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="sf-container" style={{ paddingBlock: 'var(--space-section)' }}>
        <div className="empty-state">
          <FiShoppingBag size={56} aria-hidden="true" />
          <h3>Your basket is empty</h3>
          <p>
            Fresh vegetables, fruits, and everyday essentials are just a few taps away.
          </p>
          <Link to="/shop" className="btn btn-primary btn-lg mt-4">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="sf-container cart-page">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div>
          <h1 className="cart-heading">Your Cart</h1>
          <p className="cart-subheading">{items.length} item{items.length !== 1 ? 's' : ''} · Order before 7:30 PM for tomorrow's delivery</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={clearCart}>
          Clear all
        </button>
      </div>

      <div className="cart-layout">
        {/* Items */}
        <div className="cart-items">
          <div className="cart-items-header">
            <span>Items</span>
            <span>{items.length} product{items.length !== 1 ? 's' : ''}</span>
          </div>

          {items.map(item => (
            <div key={item.id} className="cart-item">
              {/* Image */}
              <div className="cart-item-img">
                {item.imageUrl
                  ? <img src={item.imageUrl} alt={item.name} loading="lazy" />
                  : <span aria-hidden="true">🥦</span>}
              </div>

              {/* Info */}
              <div>
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-unit">per {item.unit}</div>
                <div className="cart-item-price">₹{Number(item.price).toFixed(2)} each</div>
              </div>

              {/* Controls */}
              <div className="cart-item-controls">
                <div className="cart-item-subtotal" aria-label={`Subtotal: ₹${(item.price * item.quantity).toFixed(2)}`}>
                  ₹{(item.price * item.quantity).toFixed(2)}
                </div>
                <div className="qty-control" role="group" aria-label={`Quantity of ${item.name}`}>
                  <button
                    className="qty-btn"
                    onClick={() => updateQty(item.id, item.quantity - 1)}
                    aria-label="Decrease"
                  >
                    <FiMinus size={12} />
                  </button>
                  <span className="qty-num" aria-live="polite">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => updateQty(item.id, item.quantity + 1)}
                    aria-label="Increase"
                  >
                    <FiPlus size={12} />
                  </button>
                </div>
                <button
                  className="cart-remove"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <FiTrash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="cart-summary" aria-label="Order summary">
          <div className="cart-summary-card">
            <div className="cart-summary-header">Order Summary</div>
            <div className="cart-summary-body">
              {items.map(item => (
                <div key={item.id} className="summary-row">
                  <span>{item.name} × {item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}

              <div className="summary-divider" />

              <div className="summary-row">
                <span>Delivery</span>
                <span style={{ color: 'var(--color-primary-600)', fontWeight: 700 }}>Free</span>
              </div>

              <div className="summary-divider" />

              <div className="summary-row summary-total">
                <span>Total</span>
                <span>₹{totalAmount.toFixed(2)}</span>
              </div>

              {totalAmount < 100 && (
                <div className="min-order-warn" role="alert">
                  Minimum order ₹100 — add ₹{(100 - totalAmount).toFixed(2)} more
                </div>
              )}

              <div className="delivery-note">
                <FiTruck size={13} aria-hidden="true" />
                Next morning delivery: 6:00 – 9:00 AM
              </div>

              <button
                className="btn btn-primary btn-block btn-lg"
                onClick={handleCheckout}
                disabled={totalAmount < 100}
                aria-disabled={totalAmount < 100}
                style={{ marginTop: 'var(--space-3)' }}
              >
                Proceed to Checkout <FiArrowRight size={16} />
              </button>

              <Link to="/shop" className="btn btn-ghost btn-block" style={{ marginTop: 'var(--space-2)' }}>
                Continue Shopping
              </Link>
            </div>
          </div>

          <div className="cart-promise" aria-label="Our delivery promise">
            <div className="cart-promise-title">Our Promise</div>
            <span>✦ Order by 7:30 PM today</span>
            <span>✦ Sourced fresh after your order</span>
            <span>✦ Quality checked before packing</span>
            <span>✦ Delivered 6:00 – 9:00 AM</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
