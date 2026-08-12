import React, { useEffect, useState } from 'react';
import { getCustomers, toggleCustomer } from '../../api/admin';
import toast from 'react-hot-toast';
import './Admin.css';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch]       = useState('');
  const [loading, setLoading]     = useState(true);

  const load = () => {
    getCustomers()
      .then(r => setCustomers(r.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async (id) => {
    try {
      await toggleCustomer(id);
      toast.success('Customer status updated', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      load();
    } catch { toast.error('Failed to update'); }
  };

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  return (
    <div>
      <div className="admin-toolbar">
        <div>
          <div className="admin-page-title" style={{ marginBottom: 0 }}>Customers</div>
          <div className="admin-page-sub" style={{ marginBottom: 0 }}>{filtered.length} of {customers.length}</div>
        </div>
        <div className="admin-search">
          <input
            placeholder="Search by name, email, phone…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th><th>Email</th><th>Phone</th>
                <th>Area</th><th>Joined</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: 'var(--color-primary-700)', color: '#fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 800, fontSize: 'var(--text-xs)', flexShrink: 0,
                      }}>
                        {c.name?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600 }}>{c.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--color-text-3)' }}>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>{[c.area, c.city].filter(Boolean).join(', ') || '—'}</td>
                  <td style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>
                    {new Date(c.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td>
                    <span className={`badge ${c.isActive ? 'badge-green' : 'badge-red'}`}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${c.isActive ? 'btn-danger' : 'btn-primary'}`}
                      onClick={() => handleToggle(c.id)}
                    >
                      {c.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-text-4)', padding: '3rem' }}>
                    No customers found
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
