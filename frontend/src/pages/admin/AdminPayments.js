import React, { useEffect, useState } from 'react';
import { getPendingPayments, getAllPayments, verifyPayment, rejectPayment } from '../../api/admin';
import { FiCheckCircle, FiXCircle, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Admin.css';

const PAY_CFG = {
  PENDING:   { cls: 'badge-yellow', label: 'Pending'   },
  SUBMITTED: { cls: 'badge-orange', label: 'Submitted' },
  VERIFIED:  { cls: 'badge-green',  label: 'Verified'  },
  FAILED:    { cls: 'badge-red',    label: 'Failed'    },
  REFUNDED:  { cls: 'badge-gray',   label: 'Refunded'  },
};

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [viewAll, setViewAll]   = useState(false);
  const [loading, setLoading]   = useState(true);

  const load = () => {
    setLoading(true);
    (viewAll ? getAllPayments : getPendingPayments)()
      .then(r => setPayments(r.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [viewAll]);

  const handleVerify = async (id) => {
    try {
      await verifyPayment(id);
      toast.success('Payment verified — order confirmed.', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      load();
    } catch { toast.error('Failed to verify'); }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Reject this payment? The order will be cancelled.')) return;
    try {
      await rejectPayment(id);
      toast.success('Payment rejected');
      load();
    } catch { toast.error('Failed to reject'); }
  };

  return (
    <div>
      <div className="admin-toolbar">
        <div>
          <div className="admin-page-title" style={{ marginBottom: 0 }}>Payments</div>
          <div className="admin-page-sub" style={{ marginBottom: 0 }}>
            {!viewAll && payments.length > 0
              ? `${payments.length} awaiting verification`
              : 'Payment records'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <button className={`btn btn-sm ${!viewAll ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setViewAll(false)}>
            Pending
          </button>
          <button className={`btn btn-sm ${viewAll ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setViewAll(true)}>
            All Payments
          </button>
          <button className="btn btn-ghost btn-sm" onClick={load} aria-label="Refresh">
            <FiRefreshCw size={14} />
          </button>
        </div>
      </div>

      {!viewAll && payments.length > 0 && (
        <div className="alert-warning" role="alert">
          ⏰ {payments.length} payment{payments.length !== 1 ? 's' : ''} awaiting your verification
        </div>
      )}

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order #</th><th>Customer</th><th>Amount</th>
                <th>UTR Number</th><th>Submitted</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(p => {
                const cfg = PAY_CFG[p.status] || { cls: 'badge-gray', label: p.status };
                return (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700 }}>#{p.order?.orderNumber}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.user?.name}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>{p.user?.phone}</div>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--color-primary-700)' }}>
                      ₹{Number(p.amount).toFixed(2)}
                    </td>
                    <td>
                      {p.utrNumber
                        ? <code style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--color-text)' }}>{p.utrNumber}</code>
                        : <span style={{ color: 'var(--color-text-4)' }}>Not submitted</span>}
                    </td>
                    <td style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-3)' }}>
                      {new Date(p.updatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td><span className={`badge ${cfg.cls}`}>{cfg.label}</span></td>
                    <td>
                      {p.status === 'SUBMITTED' ? (
                        <div className="actions">
                          <button className="btn btn-primary btn-sm" onClick={() => handleVerify(p.id)}>
                            <FiCheckCircle size={13} /> Verify
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleReject(p.id)}>
                            <FiXCircle size={13} /> Reject
                          </button>
                        </div>
                      ) : p.status === 'VERIFIED' ? (
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-primary-600)', fontWeight: 600 }}>
                          ✅ {p.verifiedBy?.name}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-text-4)', padding: '3rem' }}>
                    {viewAll ? 'No payments recorded' : '✅ No pending verifications'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
