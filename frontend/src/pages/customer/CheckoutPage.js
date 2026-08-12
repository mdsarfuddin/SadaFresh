import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { getAreas } from '../../api/products';
import { placeOrder } from '../../api/orders';
import toast from 'react-hot-toast';
import { FiTruck, FiArrowRight } from 'react-icons/fi';
import './CheckoutPage.css';

export default function CheckoutPage() {
  const { items, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    deliveryAddress: user?.address || '',
    deliveryArea:    user?.area    || '',
    notes:           '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    getAreas().then(r => setAreas(r.data.data || []));
  }, []);

  const handleChange = e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.deliveryAddress.trim()) e.deliveryAddress = 'Delivery address is required';
    if (!form.deliveryArea)           e.deliveryArea    = 'Please select your area';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const orderItems = items.map(i => ({ productId: i.id, quantity: i.quantity }));
      const res = await placeOrder({ ...form, items: orderItems });
      clearCart();
      toast.success('Order placed!', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      navigate(`/orders/${res.data.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) { navigate('/cart'); return null; }

  return (
    <div className="sf-container checkout-page">
      <h1 className="checkout-heading">Checkout</h1>

      {/* Progress indicator */}
      <div className="checkout-steps" aria-label="Checkout progress">
        <div className="checkout-step-item step-active">
          <span className="checkout-step-num">1</span> Delivery
        </div>
        <span className="checkout-step-sep" aria-hidden="true">›</span>
        <div className="checkout-step-item step-inactive">
          <span className="checkout-step-num">2</span> Payment
        </div>
        <span className="checkout-step-sep" aria-hidden="true">›</span>
        <div className="checkout-step-item step-inactive">
          <span className="checkout-step-num">3</span> Confirmed
        </div>
      </div>

      <div className="checkout-layout">
        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="checkout-form-card">
            <div className="checkout-form-header">Delivery Details</div>
            <div className="checkout-form-body">
              <div className="form-group">
                <label className="form-label" htmlFor="deliveryAddress">Full Address *</label>
                <textarea
                  id="deliveryAddress"
                  name="deliveryAddress"
                  value={form.deliveryAddress}
                  onChange={handleChange}
                  className={`form-textarea ${errors.deliveryAddress ? 'error' : ''}`}
                  placeholder="Flat no., Building, Street, Colony..."
                  rows={3}
                />
                {errors.deliveryAddress && <div className="form-error" role="alert">{errors.deliveryAddress}</div>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="deliveryArea">Delivery Area *</label>
                <select
                  id="deliveryArea"
                  name="deliveryArea"
                  value={form.deliveryArea}
                  onChange={handleChange}
                  className={`form-select ${errors.deliveryArea ? 'error' : ''}`}
                >
                  <option value="">Select your area</option>
                  {areas.map(a => (
                    <option key={a.id} value={a.name}>{a.name}, {a.city}</option>
                  ))}
                </select>
                {errors.deliveryArea && <div className="form-error" role="alert">{errors.deliveryArea}</div>}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="notes">Special Instructions <span style={{ color: 'var(--color-text-4)', fontWeight: 400 }}>(optional)</span></label>
                <textarea
                  id="notes"
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  className="form-textarea"
                  placeholder="Gate code, preferred spot, any instructions..."
                  style={{ minHeight: '70px' }}
                />
              </div>

              <div className="delivery-slot-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                  <FiTruck size={16} />
                  <strong>Delivery Slot</strong>
                </div>
                Tomorrow morning — <strong>6:00 AM – 9:00 AM</strong><br />
                <span style={{ color: 'var(--color-primary-600)', fontSize: 'var(--text-xs)' }}>
                  After placing your order, scan the PhonePe QR on your order page and pay by 7:45 PM.
                </span>
              </div>
            </div>
          </div>

          <button
            className="btn btn-primary btn-block btn-lg"
            type="submit"
            disabled={loading}
            style={{ marginTop: 'var(--space-5)' }}
          >
            {loading ? 'Placing Order…' : <>Place Order <FiArrowRight size={16} /></>}
          </button>
        </form>

        {/* Summary */}
        <aside className="checkout-summary" aria-label="Order summary">
          <div className="checkout-summary-card">
            <div className="checkout-form-header">
              Your Order · {items.length} item{items.length !== 1 ? 's' : ''}
            </div>
            <div style={{ padding: '1.25rem' }}>
              {items.map(item => (
                <div key={item.id} className="checkout-item">
                  <div>
                    <div className="checkout-item-name">{item.name}</div>
                    <div className="checkout-item-qty">₹{Number(item.price).toFixed(2)} × {item.quantity}</div>
                  </div>
                  <div className="checkout-item-sub">₹{(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}

              <div className="summary-divider" style={{ margin: 'var(--space-4) 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-3)' }}>Delivery</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--color-primary-600)' }}>Free</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>Total</span>
                <span style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, letterSpacing: '-0.04em' }}>
                  ₹{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
