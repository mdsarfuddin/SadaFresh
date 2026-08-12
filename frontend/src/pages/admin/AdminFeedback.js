import React, { useEffect, useState } from 'react';
import { getAllFeedback, replyFeedback } from '../../api/admin';
import StarRating from '../../components/ui/StarRating';
import { FiMessageSquare, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Admin.css';

export default function AdminFeedback() {
  const [feedbacks, setFeedbacks]   = useState([]);
  const [replyModal, setReplyModal] = useState(null);
  const [reply, setReply]           = useState('');
  const [saving, setSaving]         = useState(false);

  const load = () => getAllFeedback().then(r => setFeedbacks(r.data.data || []));
  useEffect(() => { load(); }, []);

  const handleReply = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await replyFeedback(replyModal.id, reply);
      toast.success('Reply sent', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      setReplyModal(null);
      setReply('');
      load();
    } catch { toast.error('Failed to send reply'); }
    finally   { setSaving(false); }
  };

  return (
    <div>
      <div className="admin-page-title">Customer Feedback</div>
      <p className="admin-page-sub">{feedbacks.length} review{feedbacks.length !== 1 ? 's' : ''}</p>

      {feedbacks.length === 0 ? (
        <div className="empty-state">
          <FiMessageSquare size={48} aria-hidden="true" />
          <h3>No feedback yet</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {feedbacks.map(fb => (
            <div key={fb.id} className="card">
              <div className="card-body">
                {/* Header row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%',
                      background: 'var(--color-primary-700)', color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 800, flexShrink: 0,
                    }}>
                      {fb.user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 'var(--text-base)' }}>{fb.user?.name}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>
                        {new Date(fb.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <StarRating value={fb.rating} size={16} />
                    {fb.isPublic && <span className="badge badge-green">Public</span>}
                  </div>
                </div>

                {fb.order && (
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)', marginBottom: 'var(--space-2)' }}>
                    Order #{fb.order.orderNumber}
                  </div>
                )}

                {fb.comment && (
                  <p style={{ color: 'var(--color-text-2)', fontSize: 'var(--text-sm)', lineHeight: 1.65, marginBottom: 'var(--space-3)' }}>
                    {fb.comment}
                  </p>
                )}

                {(fb.freshnessRating > 0 || fb.deliveryRating > 0) && (
                  <div style={{ display: 'flex', gap: 'var(--space-6)', marginBottom: 'var(--space-3)', flexWrap: 'wrap' }}>
                    {fb.freshnessRating > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--color-text-3)' }}>
                        Freshness: <StarRating value={fb.freshnessRating} size={13} />
                      </div>
                    )}
                    {fb.deliveryRating > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--color-text-3)' }}>
                        Delivery: <StarRating value={fb.deliveryRating} size={13} />
                      </div>
                    )}
                  </div>
                )}

                {fb.adminReply ? (
                  <div style={{
                    background: 'var(--color-primary-50)',
                    border: '1px solid var(--color-primary-200)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-4)',
                    fontSize: 'var(--text-sm)',
                  }}>
                    <div style={{ fontWeight: 700, color: 'var(--color-primary-700)', marginBottom: 'var(--space-2)', fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Your Reply
                    </div>
                    {fb.adminReply}
                  </div>
                ) : (
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: 'var(--space-2)' }}
                    onClick={() => { setReplyModal(fb); setReply(''); }}
                  >
                    <FiMessageSquare size={14} /> Reply
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {replyModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setReplyModal(null)}>
          <div className="modal" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <div className="modal-title">Reply to {replyModal.user?.name}</div>
              <button className="modal-close" onClick={() => setReplyModal(null)} aria-label="Close">
                <FiX size={16} />
              </button>
            </div>
            {replyModal.comment && (
              <div style={{
                background: 'var(--color-bg-warm)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-4)',
                fontSize: 'var(--text-sm)',
                color: 'var(--color-text-2)',
                marginBottom: 'var(--space-5)',
                fontStyle: 'italic',
              }}>
                "{replyModal.comment}"
              </div>
            )}
            <form onSubmit={handleReply}>
              <div className="form-group">
                <label className="form-label" htmlFor="admin-reply">Your Reply</label>
                <textarea
                  id="admin-reply"
                  className="form-textarea"
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  placeholder="Write a helpful, empathetic response…"
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setReplyModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Sending…' : 'Send Reply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
