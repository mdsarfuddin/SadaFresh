import React, { useEffect, useState } from 'react';
import { getAdminProducts, createProduct, updateProduct, setDailyPrice, getAdminCategories } from '../../api/admin';
import { FiPlus, FiEdit2, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Admin.css';

const EMPTY = { name: '', description: '', unit: '', price: '', stock: '', categoryId: '', isAvailable: true };

export default function AdminProducts() {
  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal]   = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm]             = useState(EMPTY);
  const [priceModal, setPriceModal] = useState(null);
  const [newPrice, setNewPrice]     = useState('');
  const [saving, setSaving]         = useState(false);
  const [search, setSearch]         = useState('');

  const load = () => {
    getAdminProducts().then(r => setProducts(r.data.data || []));
    getAdminCategories().then(r => setCategories(r.data.data || []));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(EMPTY); setEditProduct(null); setShowModal(true); };
  const openEdit   = (p) => {
    setForm({
      name: p.name, description: p.description || '',
      unit: p.unit, price: p.pricePerUnit,
      stock: p.stockQuantity, categoryId: p.category?.id || '',
      isAvailable: p.isAvailable,
    });
    setEditProduct(p);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editProduct) { await updateProduct(editProduct.id, form); toast.success('Product updated'); }
      else             { await createProduct(form);                  toast.success('Product created'); }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving product');
    } finally { setSaving(false); }
  };

  const handleSetPrice = async (e) => {
    e.preventDefault();
    if (!newPrice) return;
    try {
      await setDailyPrice(priceModal.id, parseFloat(newPrice));
      toast.success('Daily price updated', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      setPriceModal(null);
      setNewPrice('');
      load();
    } catch { toast.error('Failed to update price'); }
  };

  const filtered = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="admin-toolbar">
        <div>
          <div className="admin-page-title" style={{ marginBottom: 0 }}>Products</div>
          <div className="admin-page-sub" style={{ marginBottom: 0 }}>{products.length} products</div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <div className="admin-search">
            <input
              placeholder="Search products…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={openCreate}>
            <FiPlus size={15} /> Add Product
          </button>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th><th>Category</th><th>Unit</th>
              <th>Price</th><th>Stock</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  {p.description && (
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.description}
                    </div>
                  )}
                </td>
                <td>{p.category?.name || '—'}</td>
                <td>{p.unit}</td>
                <td style={{ fontWeight: 700 }}>₹{Number(p.pricePerUnit).toFixed(2)}</td>
                <td>{p.stockQuantity}</td>
                <td>
                  <span className={`badge ${p.isAvailable ? 'badge-green' : 'badge-red'}`}>
                    {p.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </td>
                <td>
                  <div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)} aria-label="Edit">
                      <FiEdit2 size={13} />
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => { setPriceModal(p); setNewPrice(''); }}>
                      Set Price
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-text-4)', padding: '3rem' }}>
                  No products found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Product Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editProduct ? 'Edit Product' : 'New Product'}</div>
              <button className="modal-close" onClick={() => setShowModal(false)} aria-label="Close"><FiX size={16} /></button>
            </div>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Name *</label>
                <input className="form-input" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Category</label>
                <select className="form-select" value={form.categoryId}
                  onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-3)' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Unit *</label>
                  <input className="form-input" placeholder="500g, 1kg…" value={form.unit}
                    onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Price (₹) *</label>
                  <input className="form-input" type="number" step="0.01" min="0" value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Stock</label>
                  <input className="form-input" type="number" min="0" value={form.stock}
                    onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={form.description} style={{ minHeight: '70px' }}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 500 }}>
                <input type="checkbox" checked={form.isAvailable}
                  onChange={e => setForm(f => ({ ...f, isAvailable: e.target.checked }))} />
                Available for ordering
              </label>
              <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Daily Price Modal */}
      {priceModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setPriceModal(null)}>
          <div className="modal" style={{ maxWidth: '360px' }}>
            <div className="modal-header">
              <div className="modal-title">Set Today's Price</div>
              <button className="modal-close" onClick={() => setPriceModal(null)} aria-label="Close"><FiX size={16} /></button>
            </div>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-3)', marginBottom: 'var(--space-4)' }}>
              {priceModal.name} · Current: ₹{Number(priceModal.pricePerUnit).toFixed(2)}
            </p>
            <form onSubmit={handleSetPrice}>
              <div className="form-group">
                <label className="form-label">New Price for Today (₹)</label>
                <input className="form-input" type="number" step="0.01" min="0"
                  value={newPrice} onChange={e => setNewPrice(e.target.value)}
                  placeholder={priceModal.pricePerUnit} required />
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setPriceModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Update Price</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
