import React, { useEffect, useState } from 'react';
import { getAdminOrders, updateOrderStatus } from '../../api/admin';
import OrderStatusBadge from '../../components/ui/OrderStatusBadge';
import { FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Admin.css';

const STATUSES = ['ALL','PENDING','LOCKED','PAYMENT_PENDING','CONFIRMED','PACKED','OUT_FOR_DELIVERY','DELIVERED','CANCELLED'];
const NEXT_STATUS = { CONFIRMED: 'PACKED', PACKED: 'OUT_FOR_DELIVERY', OUT_FOR_DELIVERY: 'DELIVERED' };

export default function AdminOrders() {
  const [orders, setOrders]   = useState([]);
  const [filter, setFilter]   = useState('ALL');
  const [loading, setLoading] = useState(true);

  const load = (status) => {
    setLoading(true);
    getAdminOrders(status === 'ALL' ? '' : status)
      .then(r => setOrders(r.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(filter); }, [filter]);

  const handleStatus = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      toast.success('Status updated', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      load(filter);
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <div>
      <div className="admin-toolbar">
        <div>
          <div className="admin-page-title" style={{ marginBottom: 0 }}>Orders</div>
          <div className="admin-page-sub" style={{ marginBottom: 0 }}>
            {loading ? '…' : `${orders.length} order${orders.length !== 1 ? 's' : ''}`}
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => load(filter)}>
          <FiRefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Status filter tabs */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)', flexWrap: 'wrap' }}>
        {STATUSES.map(s => (
          <button
            key={s}
            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter(s)}
          >
            {s === 'ALL' ? 'All' : s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order #</th><th>Customer</th><th>Area</th>
                <th>Total</th><th>Delivery</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td><span style={{ fontWeight: 700 }}>#{o.orderNumber}</span></td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{o.user?.name}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>{o.user?.phone}</div>
                  </td>
                  <td>{o.deliveryArea}</td>
                  <td style={{ fontWeight: 700, color: 'var(--color-primary-700)' }}>
                    ₹{Number(o.totalAmount).toFixed(2)}
                  </td>
                  <td style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-3)' }}>
                    {o.deliveryDate ? new Date(o.deliveryDate).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td><OrderStatusBadge status={o.status} /></td>
                  <td>
                    <div className="actions">
                      {NEXT_STATUS[o.status] && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleStatus(o.id, NEXT_STATUS[o.status])}
                        >
                          → {NEXT_STATUS[o.status].replace(/_/g,' ')}
                        </button>
                      )}
                      {!['DELIVERED','CANCELLED'].includes(o.status) && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleStatus(o.id, 'CANCELLED')}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-text-4)', padding: '3rem' }}>
                    No orders found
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
