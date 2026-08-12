import React, { useEffect, useState } from 'react';
import { submitFeedback, getMyFeedback } from '../../api/user';
import { getMyOrders } from '../../api/orders';
import StarRating from '../../components/ui/StarRating';
import { FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function FeedbackPage() {
  const [orders, setOrders]       = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [form, setForm]           = useState({ rating: 0, freshnessRating: 0, deliveryRating: 0, comment: '', orderId: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getMyOrders().then(r => setOrders((r.data.data || []).filter(o => o.status === 'DELIVERED')));
    getMyFeedback().then(r => setFeedbacks(r.data.data || []));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.rating === 0) { toast.error('Please give an overall rating'); return; }
    setSubmitting(true);
    try {
      await submitFeedback(form);
      toast.success('Thank you for your feedback!', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      setForm({ rating: 0, freshnessRating: 0, deliveryRating: 0, comment: '', orderId: '' });
      getMyFeedback().then(r => setFeedbacks(r.data.data || []));
    } catch { toast.error('Failed to submit feedback'); }
    finally   { setSubmitting(false); }
  };

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '60vh', paddingBlock: 'clamp(2rem,4vw,3.5rem)' }}>
      <div className="sf-container-sm">
        <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 'var(--space-2)' }}>
          Feedback
        </h1>
        <p style={{ color: 'var(--color-text-3)', fontSize: 'var(--text-sm)', marginBottom: 'clamp(1.5rem,3vw,2.5rem)' }}>
          Help us improve by sharing your experience
        </p>

        {/* Form */}
        <div className="card" style={{ marginBottom: 'var(--space-8)' }}>
          <div className="card-header">Share Your Experience</div>
          <div className="card-body">
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="fb-order">Related Order (optional)</label>
                <select id="fb-order" className="form-select" value={form.orderId}
                  onChange={e => setForm(f => ({ ...f, orderId: e.target.value }))}>
                  <option value="">Select a delivered order</option>
                  {orders.map(o => <option key={o.id} value={o.id}>#{o.orderNumber}</option>)}
                </select>
              </div>

              <div>
                <div className="form-label" style={{ marginBottom: 'var(--space-2)' }}>Overall Rating *</div>
                <StarRating value={form.rating} onChange={v => setForm(f => ({ ...f, rating: v }))} size={28} />
              </div>
              <div>
                <div className="form-label" style={{ marginBottom: 'var(--space-2)' }}>Freshness Rating</div>
                <StarRating value={form.freshnessRating} onChange={v => setForm(f => ({ ...f, freshnessRating: v }))} size={22} />
              </div>
              <div>
                <div className="form-label" style={{ marginBottom: 'var(--space-2)' }}>Delivery Rating</div>
                <StarRating value={form.deliveryRating} onChange={v => setForm(f => ({ ...f, deliveryRating: v }))} size={22} />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="fb-comment">Your Comments</label>
                <textarea id="fb-comment" className="form-textarea"
                  placeholder="Tell us about your experience…"
                  value={form.comment}
                  onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} />
              </div>

              <button className="btn btn-primary" type="submit" disabled={submitting} style={{ alignSelf: 'flex-start' }}>
                <FiSend size={15} /> {submitting ? 'Submitting…' : 'Submit Feedback'}
              </button>
            </form>
          </div>
        </div>

        {/* Past feedbacks */}
        {feedbacks.length > 0 && (
          <div>
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 'var(--space-4)' }}>
              Your Past Feedback
            </h2>
            {feedbacks.map(fb => (
              <div key={fb.id} className="card" style={{ marginBottom: 'var(--space-3)' }}>
                <div className="card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    <StarRating value={fb.rating} size={16} />
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>
                      {new Date(fb.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  {fb.comment && (
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-2)', lineHeight: 1.65, marginBottom: fb.adminReply ? 'var(--space-4)' : 0 }}>
                      {fb.comment}
                    </p>
                  )}
                  {fb.adminReply && (
                    <div style={{
                      background: 'var(--color-primary-50)',
                      border: '1px solid var(--color-primary-200)',
                      borderRadius: 'var(--radius-lg)',
                      padding: 'var(--space-4)',
                    }}>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary-700)', marginBottom: 'var(--space-2)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        SadaFresh Reply
                      </div>
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-2)', lineHeight: 1.65 }}>{fb.adminReply}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
