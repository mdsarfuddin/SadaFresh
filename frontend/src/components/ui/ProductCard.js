import React from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiMinus } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { items, addItem, updateQty } = useCart();
  const cartItem = items.find(i => i.id === product.id);
  const qty = cartItem?.quantity || 0;

  const handleAdd = (e) => {
    e.preventDefault();
    addItem(product, 1);
    toast.success(`${product.name} added`, {
      style: {
        background: 'var(--color-primary-800)',
        color: '#fff',
        fontWeight: 600,
      },
      iconTheme: { primary: '#4ade80', secondary: '#fff' },
    });
  };
  const handleIncrease = (e) => { e.preventDefault(); updateQty(product.id, qty + 1); };
  const handleDecrease = (e) => { e.preventDefault(); updateQty(product.id, qty - 1); };

  return (
    <Link to={`/shop/${product.id}`} className="product-card" tabIndex={0}>
      {/* Image */}
      <div className="product-card-img">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="product-card-placeholder" aria-hidden="true">
            {product.categoryName === 'Fruits'       ? '🍎' :
             product.categoryName === 'Vegetables'   ? '🥦' :
             product.categoryName === 'Dairy'        ? '🥛' :
             product.categoryName === 'Leafy Greens' ? '🥬' :
             product.categoryName === 'Grains & Pulses' ? '🌾' : '🛒'}
          </div>
        )}
        <div className="product-card-tags">
          {product.isSeasonal && <span className="product-tag seasonal">Seasonal</span>}
          {product.isAvailable && <span className="product-tag fresh">Picked fresh</span>}
        </div>
        {!product.isAvailable && (
          <div className="product-unavailable">Out of stock</div>
        )}
      </div>

      {/* Body */}
      <div className="product-card-body">
        <div className="product-card-category">{product.categoryName}</div>
        <h3 className="product-card-name">{product.name}</h3>
        <div className="freshness-indicator" aria-label="Freshness status">
          <span aria-hidden="true">✦</span> Farm sourced daily
        </div>

        <div className="product-card-footer">
          <div className="product-price">
            <span className="price-amount">₹{Number(product.price).toFixed(2)}</span>
            <span className="price-unit">/ {product.unit}</span>
          </div>

          {product.isAvailable && (
            qty > 0 ? (
              <div className="qty-control" onClick={e => e.preventDefault()} role="group" aria-label="Quantity">
                <button className="qty-btn" onClick={handleDecrease} aria-label="Decrease quantity">
                  <FiMinus size={12} />
                </button>
                <span className="qty-num" aria-live="polite">{qty}</span>
                <button className="qty-btn" onClick={handleIncrease} aria-label="Increase quantity">
                  <FiPlus size={12} />
                </button>
              </div>
            ) : (
              <button className="add-btn" onClick={handleAdd} aria-label={`Add ${product.name} to cart`}>
                <FiPlus size={13} />
                Add
              </button>
            )
          )}
        </div>
      </div>
    </Link>
  );
}
