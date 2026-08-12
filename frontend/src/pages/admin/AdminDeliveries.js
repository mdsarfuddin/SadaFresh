import React, { useEffect, useState } from 'react';
import { getDeliveries, assignDelivery, getAdminOrders } from '../../api/admin';
import { FiPlus, FiX, FiTruck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Admin.css';

const DLV_CFG = {
  PENDING:          { cls: 'badge-yellow', label: 'Pending'          },
  ASSIGNED:         { cls: 'badge-blue',   label: 'Assigned'         },
  PICKED_UP:        { cls: 'badge-orange', label: 'Picked Up'        },
  OUT_FOR_DELIVERY: { cls: 'badge-orange', label: 'Out for Delivery' },
  DELIVERED:        { cls: 'badge-green',  label: 'Delivered'        },
  FAILED:           { cls: 'badge-red',    label: 'Failed'           },
};

export default function AdminDeliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [orders, setOrders]         = useState([]);
  const [showModal, setShowModal]   = useState(false);
  const [form, setForm]             = useState({ orderId: '', personName: '', personPhone: '' });
  const [saving, setSaving]         = useState(false);

  const load = () => {
    getDeliveries().then(r => setDeliveries(r.data.data || []));
    getAdminOrders('CONFIRMED').then(r => setOrders(r.data.data || []));
  };

  useEffect(() => { load(); }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await assignDelivery(form);
      toast.success('Delivery assigned', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      setShowModal(false);
      setForm({ orderId: '', personName: '', personPhone: '' });
      load();
    } catch { toast.error('Failed to assign delivery'); }
    finally   { setSaving(false); }
  };

  return (
    <div>
      <div className="admin-toolbar">
        <div>
          <div className="admin-page-title" style={{ marginBottom: 0 }}>Deliveries</div>
          <div className="admin-page-sub" style={{ marginBottom: 0 }}>{deliveries.length} delivery records</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus size={15} /> Assign Delivery
        </button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order #</th><th>Customer</th><th>Area</th>
              <th>Delivery Person</th><th>Phone</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {deliveries.map(d => {
              const cfg = DLV_CFG[d.status] || { cls: 'badge-gray', label: d.status };
              return (
                <tr key={d.id}>
                  <td style={{ fontWeight: 700 }}>#{d.order?.orderNumber}</td>
                  <td style={{ fontWeight: 600 }}>{d.order?.user?.name}</td>
                  <td>{d.order?.deliveryArea}</td>
                  <td>{d.deliveryPersonName || <span style={{ color: 'var(--color-text-4)' }}>—</span>}</td>
                  <td>{d.deliveryPersonPhone || <span style={{ color: 'var(--color-text-4)' }}>—</span>}</td>
                  <td><span className={`badge ${cfg.cls}`}>{cfg.label}</span></td>
                </tr>
              );
            })}
            {deliveries.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--color-text-4)', padding: '3rem' }}>
                  No deliveries yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <div className="modal-title">Assign Delivery</div>
              <button className="modal-close" onClick={() => setShowModal(false)} aria-label="Close">
                <FiX size={16} />
              </button>
            </div>
            <form onSubmit={handleAssign} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="dlv-order">Confirmed Order *</label>
                <select
                  id="dlv-order"
                  className="form-select"
                  value={form.orderId}
                  onChange={e => setForm(f => ({ ...f, orderId: e.target.value }))}
                  required
                >
                  <option value="">Select order</option>
                  {orders.map(o => (
                    <option key={o.id} value={o.id}>
                      #{o.orderNumber} — {o.user?.name} ({o.deliveryArea})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="dlv-name">Delivery Person Name *</label>
                <input
                  id="dlv-name"
                  className="form-input"
                  value={form.personName}
                  onChange={e => setForm(f => ({ ...f, personName: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="dlv-phone">Phone Number *</label>
                <input
                  id="dlv-phone"
                  className="form-input"
                  value={form.personPhone}
                  onChange={e => setForm(f => ({ ...f, personPhone: e.target.value }))}
                  inputMode="tel"
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <FiTruck size={14} /> {saving ? 'Assigning…' : 'Assign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
