import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrder, getPayment, submitPayment } from '../../api/orders';
import OrderStatusBadge from '../../components/ui/OrderStatusBadge';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiMapPin, FiCalendar, FiClock } from 'react-icons/fi';

const STEPS = [
  { key: 'PENDING',          label: 'Order Placed' },
  { key: 'LOCKED',           label: 'Order Locked' },
  { key: 'PAYMENT_PENDING',  label: 'Awaiting Payment' },
  { key: 'CONFIRMED',        label: 'Confirmed' },
  { key: 'PACKED',           label: 'Packed' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED',        label: 'Delivered' },
];

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder]         = useState(null);
  const [payment, setPayment]     = useState(null);
  const [utr, setUtr]             = useState('');
  const [loading, setLoading]     = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const oRes = await getOrder(id);
      const o = oRes.data.data;
      setOrder(o);
      const needsPmt = ['LOCKED','PAYMENT_PENDING','CONFIRMED','PACKED','OUT_FOR_DELIVERY','DELIVERED'];
      if (needsPmt.includes(o.status)) {
        try { const pRes = await getPayment(id); setPayment(pRes.data.data); } catch {}
      }
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!utr.trim()) { toast.error('Enter your UTR number'); return; }
    setSubmitting(true);
    try {
      await submitPayment(id, utr);
      toast.success('Payment submitted — we will verify shortly.', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit payment');
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;
  if (!order)  return (
    <div className="sf-container" style={{ paddingBlock: 'var(--space-section)' }}>
      <div className="empty-state"><h3>Order not found</h3><Link to="/orders" className="btn btn-primary mt-4">My Orders</Link></div>
    </div>
  );

  const stepIdx = STEPS.findIndex(s => s.key === order.status);

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '60vh', paddingBottom: 'var(--space-16)' }}>
      <div className="sf-container" style={{ paddingTop: 'clamp(1.5rem,3vw,2.5rem)' }}>
        <Link to="/orders" className="btn btn-ghost btn-sm" style={{ display: 'inline-flex', marginBottom: 'clamp(1.25rem,3vw,2rem)' }}>
          <FiArrowLeft size={15} /> All Orders
        </Link>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr min(360px,100%)',
          gap: 'clamp(1.5rem,3vw,2.5rem)',
          alignItems: 'start',
        }}>
          {/* ── Left column ─────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/* Header */}
            <div className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 'var(--text-2xl)', letterSpacing: '-0.04em', marginBottom: 'var(--space-1)' }}>
                      #{order.orderNumber}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>
                      Placed {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </div>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                {/* Timeline */}
                <div style={{ marginTop: 'var(--space-6)' }}>
                  <div className="status-timeline" role="list" aria-label="Order status">
                    {STEPS.map((step, i) => {
                      const state = i < stepIdx ? 'done' : i === stepIdx ? 'current' : 'pending';
                      return (
                        <div key={step.key} className="status-step" role="listitem">
                          <div className={`status-dot ${state}`} aria-hidden="true" />
                          <div className="status-step-content">
                            <div className="status-step-label" style={{
                              color: i <= stepIdx ? 'var(--color-text)' : 'var(--color-text-4)',
                              fontWeight: i === stepIdx ? 700 : 500,
                            }}>
                              {step.label}
                            </div>
                            {i === stepIdx && (
                              <div className="status-step-time" aria-label="Current status">Current status</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="card">
              <div className="card-header">Items Ordered</div>
              <div className="card-body">
                {(order.items || []).map(item => (
                  <div key={item.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    padding: 'var(--space-3) 0',
                    borderBottom: '1px solid var(--color-border)',
                    gap: 'var(--space-4)',
                  }}>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.2rem' }}>{item.productName}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>
                        ₹{Number(item.pricePerUnit).toFixed(2)} × {item.quantity} {item.unit}
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 'var(--text-base)', color: 'var(--color-text)', flexShrink: 0 }}>
                      ₹{Number(item.subtotal).toFixed(2)}
                    </div>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 'var(--text-xl)', marginTop: 'var(--space-4)', letterSpacing: '-0.03em' }}>
                  <span style={{ fontWeight: 700, fontSize: 'var(--text-base)' }}>Total</span>
                  <span>₹{Number(order.totalAmount).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Delivery info */}
            <div className="card">
              <div className="card-header">Delivery Information</div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                  <FiMapPin size={16} style={{ color: 'var(--color-text-4)', marginTop: '0.2rem', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.25rem' }}>Address</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-2)' }}>{order.deliveryAddress}</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-3)' }}>{order.deliveryArea}</div>
                  </div>
                </div>
                {order.deliveryDate && (
                  <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                    <FiCalendar size={16} style={{ color: 'var(--color-text-4)', marginTop: '0.2rem', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.25rem' }}>Date</div>
                      <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-2)' }}>
                        {new Date(order.deliveryDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                      </div>
                    </div>
                  </div>
                )}
                <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                  <FiClock size={16} style={{ color: 'var(--color-text-4)', marginTop: '0.2rem', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.25rem' }}>Slot</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-2)' }}>{order.deliverySlot || '6:00 AM – 9:00 AM'}</div>
                  </div>
                </div>
                {order.notes && (
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-3)', background: 'var(--color-bg-warm)', borderRadius: 'var(--radius)', padding: 'var(--space-3)' }}>
                    <strong>Note:</strong> {order.notes}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Right column ─────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/* Payment section */}
            {order.status === 'PAYMENT_PENDING' && (
              <div className="card" style={{ border: '2px solid var(--color-warning)' }}>
                <div className="card-header" style={{ background: '#fffbeb', color: '#92400e', borderColor: '#fde68a' }}>
                  ⏰ Payment required by 7:45 PM
                </div>
                <div className="card-body">
                  <div style={{ textAlign: 'center', padding: 'var(--space-4) 0' }}>
                    <div style={{ fontSize: '3.5rem', marginBottom: 'var(--space-3)' }} aria-hidden="true">📱</div>
                    <div style={{ fontWeight: 800, color: 'var(--color-primary-700)', fontSize: 'var(--text-lg)', marginBottom: '0.25rem' }}>
                      Scan PhonePe QR
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)', marginBottom: 'var(--space-4)' }}>UPI: sadafresh@ybl</div>
                    <div style={{ fontSize: 'clamp(1.75rem,5vw,2.5rem)', fontWeight: 800, letterSpacing: '-0.04em' }}>
                      ₹{Number(order.totalAmount).toFixed(2)}
                    </div>
                  </div>

                  {(!payment || payment.status === 'PENDING') && (
                    <form onSubmit={handlePaymentSubmit}>
                      <div className="form-group">
                        <label className="form-label" htmlFor="utr">UTR / Transaction Number</label>
                        <input
                          id="utr"
                          type="text"
                          className="form-input"
                          placeholder="12-digit UTR number"
                          value={utr}
                          onChange={e => setUtr(e.target.value)}
                        />
                      </div>
                      <button className="btn btn-primary btn-block" type="submit" disabled={submitting}
                        style={{ background: 'var(--color-warning)', borderColor: 'var(--color-warning)' }}>
                        {submitting ? 'Submitting…' : 'Submit Payment'}
                      </button>
                    </form>
                  )}

                  {payment?.status === 'SUBMITTED' && (
                    <div style={{ background: 'var(--color-primary-50)', border: '1px solid var(--color-primary-200)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4)', textAlign: 'center', color: 'var(--color-primary-700)', fontWeight: 600 }}>
                      ✅ Payment submitted (UTR: {payment.utrNumber})<br />
                      <span style={{ fontWeight: 400, color: 'var(--color-text-3)', fontSize: 'var(--text-xs)' }}>Verification in progress</span>
                    </div>
                  )}
                  {payment?.status === 'VERIFIED' && (
                    <div className="badge badge-green" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem', fontSize: 'var(--text-sm)' }}>
                      ✅ Payment Verified
                    </div>
                  )}
                </div>
              </div>
            )}

            {payment?.status === 'VERIFIED' && order.status !== 'PAYMENT_PENDING' && (
              <div className="card">
                <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-6)' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-3)' }}>✅</div>
                  <div style={{ fontWeight: 800, color: 'var(--color-primary-700)', marginBottom: '0.25rem' }}>Payment Confirmed</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>
                    {payment.verifiedAt ? `Verified at ${new Date(payment.verifiedAt).toLocaleTimeString('en-IN')}` : ''}
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <Link to="/feedback" className="btn btn-ghost btn-block">Leave Feedback</Link>
              <Link to="/support"  className="btn btn-ghost btn-block">Need Help?</Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .order-detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
