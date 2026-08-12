import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProduct } from '../../api/products';
import { useCart } from '../../context/CartContext';
import { FiArrowLeft, FiPlus, FiMinus, FiShoppingCart, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const EMOJI_MAP = {
  Vegetables: '🥦', Fruits: '🍎', 'Leafy Greens': '🥬',
  Dairy: '🥛', 'Grains & Pulses': '🌾', 'Spices & Masala': '🌶️',
};

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { items, addItem, updateQty } = useCart();
  const cartItem = items.find(i => i.id === Number(id));
  const qty = cartItem?.quantity || 0;

  useEffect(() => {
    getProduct(id)
      .then(r => setProduct(r.data.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  if (!product) return (
    <div className="sf-container" style={{ padding: 'var(--space-16) 0' }}>
      <div className="empty-state">
        <h3>Product not found</h3>
        <p>This product may no longer be available.</p>
        <Link to="/shop" className="btn btn-primary mt-4">Back to Shop</Link>
      </div>
    </div>
  );

  const handleAdd = () => {
    addItem(product, 1);
    toast.success(`${product.name} added`, {
      style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      iconTheme: { primary: '#4ade80', secondary: '#fff' },
    });
  };

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '60vh', paddingBottom: 'var(--space-16)' }}>
      <div className="sf-container" style={{ paddingTop: 'clamp(1.5rem,3vw,2.5rem)' }}>
        <Link
          to="/shop"
          className="btn btn-ghost btn-sm"
          style={{ display: 'inline-flex', marginBottom: 'clamp(1.25rem,3vw,2rem)' }}
        >
          <FiArrowLeft size={15} /> Back to Shop
        </Link>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'clamp(280px,45%,520px) 1fr',
          gap: 'clamp(2rem,5vw,4.5rem)',
          alignItems: 'start',
        }}>
          {/* Image */}
          <div style={{
            aspectRatio: '1',
            background: 'var(--color-bg-warm)',
            borderRadius: 'var(--radius-2xl)',
            overflow: 'hidden',
            border: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ fontSize: 'clamp(4rem,12vw,8rem)' }} aria-hidden="true">
                {EMOJI_MAP[product.categoryName] || '🛒'}
              </div>
            )}
          </div>

          {/* Details */}
          <div style={{ paddingTop: 'var(--space-3)' }}>
            <span className="badge badge-green" style={{ marginBottom: 'var(--space-3)', display: 'inline-block' }}>
              {product.categoryName}
            </span>
            {product.isSeasonal && (
              <span className="badge badge-orange" style={{ marginBottom: 'var(--space-3)', marginLeft: 'var(--space-2)', display: 'inline-block' }}>
                Seasonal
              </span>
            )}

            <h1 style={{
              fontSize: 'var(--text-4xl)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: 'var(--color-text)',
              lineHeight: 1.1,
              marginBottom: 'var(--space-4)',
            }}>
              {product.name}
            </h1>

            {/* Freshness */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              color: 'var(--color-primary-600)',
              fontSize: 'var(--text-sm)',
              fontWeight: 600,
              marginBottom: 'var(--space-6)',
            }}>
              <FiCheckCircle size={15} />
              Farm sourced daily — quality checked before packing
            </div>

            {product.description && (
              <p style={{
                color: 'var(--color-text-3)',
                lineHeight: 1.7,
                marginBottom: 'var(--space-6)',
                fontSize: 'var(--text-base)',
              }}>
                {product.description}
              </p>
            )}

            {/* Price */}
            <div style={{ marginBottom: 'var(--space-6)' }}>
              <span style={{
                fontSize: 'clamp(2rem,5vw,2.75rem)',
                fontWeight: 800,
                color: 'var(--color-text)',
                letterSpacing: '-0.04em',
              }}>
                ₹{Number(product.price).toFixed(2)}
              </span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-4)', marginLeft: 'var(--space-2)' }}>
                per {product.unit}
              </span>
            </div>

            {/* Availability */}
            <div style={{ marginBottom: 'var(--space-6)' }}>
              <span className={`badge ${product.isAvailable ? 'badge-green' : 'badge-red'}`}>
                {product.isAvailable ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            {/* Cart controls */}
            {product.isAvailable && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                {qty > 0 ? (
                  <>
                    <div className="qty-control" style={{ height: '3rem', borderRadius: 'var(--radius-lg)' }}>
                      <button
                        className="qty-btn"
                        style={{ width: '3rem', height: '3rem' }}
                        onClick={() => updateQty(product.id, qty - 1)}
                        aria-label="Decrease quantity"
                      >
                        <FiMinus size={16} />
                      </button>
                      <span className="qty-num" style={{ minWidth: '2.5rem', fontSize: 'var(--text-lg)' }} aria-live="polite">
                        {qty}
                      </span>
                      <button
                        className="qty-btn"
                        style={{ width: '3rem', height: '3rem' }}
                        onClick={() => updateQty(product.id, qty + 1)}
                        aria-label="Increase quantity"
                      >
                        <FiPlus size={16} />
                      </button>
                    </div>
                    <Link to="/cart" className="btn btn-primary btn-lg">
                      <FiShoppingCart size={18} /> View Cart
                    </Link>
                  </>
                ) : (
                  <button className="btn btn-primary btn-lg" onClick={handleAdd}>
                    <FiShoppingCart size={18} /> Add to Cart
                  </button>
                )}
              </div>
            )}

            {/* Info box */}
            <div style={{
              marginTop: 'var(--space-8)',
              padding: 'var(--space-5)',
              background: 'var(--color-primary-50)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--color-primary-200)',
              fontSize: 'var(--text-sm)',
              color: 'var(--color-primary-800)',
              lineHeight: 1.65,
            }}>
              🌱 Sourced fresh after your order is confirmed. Order before 7:30 PM for delivery tomorrow between 6:00 – 9:00 AM.
            </div>
          </div>
        </div>
      </div>

      {/* Responsive layout */}
      <style>{`
        @media (max-width: 768px) {
          .product-detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
