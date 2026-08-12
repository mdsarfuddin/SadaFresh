import React, { useEffect, useState } from 'react';
import { createTicket, getMyTickets } from '../../api/user';
import { getMyOrders } from '../../api/orders';
import { FiSend, FiHelpCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const TICKET_TYPES = ['COMPLAINT', 'REFUND_REQUEST', 'REPLACE_REQUEST', 'QUERY'];
const TYPE_LABELS  = { COMPLAINT: 'Complaint', REFUND_REQUEST: 'Refund Request', REPLACE_REQUEST: 'Replace Request', QUERY: 'Query' };
const STATUS_LABELS = { OPEN: 'Open', IN_PROGRESS: 'In Progress', RESOLVED: 'Resolved', CLOSED: 'Closed' };
const STATUS_CLS    = { OPEN: 'badge-red', IN_PROGRESS: 'badge-orange', RESOLVED: 'badge-green', CLOSED: 'badge-gray' };

export default function SupportPage() {
  const [orders, setOrders]     = useState([]);
  const [tickets, setTickets]   = useState([]);
  const [form, setForm]         = useState({ type: 'QUERY', subject: '', description: '', orderId: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getMyOrders().then(r => setOrders(r.data.data || []));
    getMyTickets().then(r => setTickets(r.data.data || []));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject || !form.description) { toast.error('Please fill all required fields'); return; }
    setSubmitting(true);
    try {
      const res = await createTicket(form);
      toast.success(`Ticket ${res.data.data.ticketNumber} created`, {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      setForm({ type: 'QUERY', subject: '', description: '', orderId: '' });
      getMyTickets().then(r => setTickets(r.data.data || []));
    } catch { toast.error('Failed to create ticket'); }
    finally   { setSubmitting(false); }
  };

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '60vh', paddingBlock: 'clamp(2rem,4vw,3.5rem)' }}>
      <div className="sf-container-sm">
        <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 'var(--space-2)' }}>
          Support
        </h1>
        <p style={{ color: 'var(--color-text-3)', fontSize: 'var(--text-sm)', marginBottom: 'clamp(1.5rem,3vw,2.5rem)' }}>
          Raise a complaint, request a refund or replacement, or ask us anything.
        </p>

        <div className="card" style={{ marginBottom: 'var(--space-8)' }}>
          <div className="card-header">New Support Request</div>
          <div className="card-body">
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="sp-type">Request Type *</label>
                <select id="sp-type" className="form-select" value={form.type}
                  onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                  {TICKET_TYPES.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="sp-order">Related Order (optional)</label>
                <select id="sp-order" className="form-select" value={form.orderId}
                  onChange={e => setForm(f => ({ ...f, orderId: e.target.value }))}>
                  <option value="">Select order</option>
                  {orders.map(o => <option key={o.id} value={o.id}>#{o.orderNumber}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="sp-subject">Subject *</label>
                <input id="sp-subject" className="form-input" placeholder="Brief subject"
                  value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="sp-desc">Description *</label>
                <textarea id="sp-desc" className="form-textarea" placeholder="Describe the issue in detail…"
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required />
              </div>
              <button className="btn btn-primary" type="submit" disabled={submitting} style={{ alignSelf: 'flex-start' }}>
                <FiSend size={15} /> {submitting ? 'Submitting…' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>

        {tickets.length > 0 && (
          <div>
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 'var(--space-4)' }}>
              Your Tickets
            </h2>
            {tickets.map(t => (
              <div key={t.id} className="card" style={{ marginBottom: 'var(--space-3)' }}>
                <div className="card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <span className={`badge ${STATUS_CLS[t.status] || 'badge-gray'}`}>{STATUS_LABELS[t.status]}</span>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>{t.ticketNumber}</span>
                    </div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>
                      {new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--text-base)', marginBottom: 'var(--space-2)', color: 'var(--color-text)' }}>
                    {t.subject}
                  </div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-3)', lineHeight: 1.65, marginBottom: t.adminNotes ? 'var(--space-4)' : 0 }}>
                    {t.description}
                  </div>
                  {t.adminNotes && (
                    <div style={{
                      background: 'var(--color-primary-50)',
                      border: '1px solid var(--color-primary-200)',
                      borderRadius: 'var(--radius-lg)',
                      padding: 'var(--space-4)',
                    }}>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary-700)', marginBottom: 'var(--space-2)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Admin Response
                      </div>
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-2)', lineHeight: 1.65 }}>{t.adminNotes}</p>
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
