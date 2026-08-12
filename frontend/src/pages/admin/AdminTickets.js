import React, { useEffect, useState } from 'react';
import { getAllTickets, updateTicket } from '../../api/admin';
import { FiEdit2, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Admin.css';

const STATUS_CFG = {
  OPEN:        { cls: 'badge-red',    label: 'Open'        },
  IN_PROGRESS: { cls: 'badge-orange', label: 'In Progress' },
  RESOLVED:    { cls: 'badge-green',  label: 'Resolved'    },
  CLOSED:      { cls: 'badge-gray',   label: 'Closed'      },
};

export default function AdminTickets() {
  const [tickets, setTickets]     = useState([]);
  const [editModal, setEditModal] = useState(null);
  const [form, setForm]           = useState({ status: '', adminNotes: '' });
  const [saving, setSaving]       = useState(false);

  const load = () => getAllTickets().then(r => setTickets(r.data.data || []));
  useEffect(() => { load(); }, []);

  const openEdit = (t) => {
    setEditModal(t);
    setForm({ status: t.status, adminNotes: t.adminNotes || '' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateTicket(editModal.id, form);
      toast.success('Ticket updated', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      setEditModal(null);
      load();
    } catch { toast.error('Failed to update ticket'); }
    finally   { setSaving(false); }
  };

  return (
    <div>
      <div className="admin-page-title">Support Tickets</div>
      <p className="admin-page-sub">{tickets.length} ticket{tickets.length !== 1 ? 's' : ''}</p>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Ticket #</th><th>Customer</th><th>Type</th>
              <th>Subject</th><th>Status</th><th>Created</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(t => {
              const cfg = STATUS_CFG[t.status] || { cls: 'badge-gray', label: t.status };
              return (
                <tr key={t.id}>
                  <td>
                    <code style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-text-2)' }}>
                      {t.ticketNumber}
                    </code>
                  </td>
                  <td style={{ fontWeight: 600 }}>{t.user?.name}</td>
                  <td>
                    <span className="badge badge-gray">
                      {t.type?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td style={{ maxWidth: '200px' }}>
                    <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {t.subject}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {t.description}
                    </div>
                  </td>
                  <td><span className={`badge ${cfg.cls}`}>{cfg.label}</span></td>
                  <td style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>
                    {new Date(t.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(t)} aria-label="Edit ticket">
                      <FiEdit2 size={13} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {tickets.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-text-4)', padding: '3rem' }}>
                  No tickets
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setEditModal(null)}>
          <div className="modal" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <div className="modal-title">{editModal.ticketNumber}</div>
              <button className="modal-close" onClick={() => setEditModal(null)} aria-label="Close">
                <FiX size={16} />
              </button>
            </div>
            <div style={{
              background: 'var(--color-bg-warm)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-4)',
              marginBottom: 'var(--space-5)',
              fontSize: 'var(--text-sm)',
            }}>
              <div style={{ fontWeight: 700, marginBottom: 'var(--space-2)', color: 'var(--color-text)' }}>
                {editModal.subject}
              </div>
              <div style={{ color: 'var(--color-text-3)', lineHeight: 1.65 }}>{editModal.description}</div>
            </div>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="tk-status">Status</label>
                <select
                  id="tk-status"
                  className="form-select"
                  value={form.status}
                  onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="tk-notes">Admin Notes / Response</label>
                <textarea
                  id="tk-notes"
                  className="form-textarea"
                  value={form.adminNotes}
                  onChange={e => setForm(f => ({ ...f, adminNotes: e.target.value }))}
                  placeholder="Explain the resolution or action taken…"
                />
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setEditModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Update Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
