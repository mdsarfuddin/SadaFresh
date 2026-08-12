import React, { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../../api/user';
import { getAreas } from '../../api/products';
import { FiEdit2, FiCheck, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Field = ({ label, value }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
    <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-text-4)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
      {label}
    </span>
    <span style={{ fontSize: 'var(--text-base)', color: value ? 'var(--color-text-2)' : 'var(--color-text-4)' }}>
      {value || '—'}
    </span>
  </div>
);

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [areas, setAreas]     = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm]       = useState({});
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    Promise.all([getProfile(), getAreas()]).then(([p, a]) => {
      setProfile(p.data.data);
      setForm({ name: p.data.data.name, address: p.data.data.address || '', area: p.data.data.area || '' });
      setAreas(a.data.data || []);
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateProfile(form);
      setProfile(res.data.data);
      setEditing(false);
      toast.success('Profile updated', {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
    } catch { toast.error('Failed to update profile'); }
    finally   { setSaving(false); }
  };

  if (!profile) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '60vh', paddingBlock: 'clamp(2rem,4vw,3.5rem)' }}>
      <div className="sf-container-sm">
        <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 'clamp(1.5rem,3vw,2.5rem)' }}>
          My Profile
        </h1>

        <div className="card">
          <div className="card-body">
            {/* Avatar row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-5)', marginBottom: 'var(--space-6)' }}>
              <div style={{
                width: 'clamp(56px,10vw,80px)',
                height: 'clamp(56px,10vw,80px)',
                borderRadius: '50%',
                background: 'var(--color-primary-700)',
                color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 'clamp(1.25rem,4vw,2rem)',
                fontWeight: 800,
                flexShrink: 0,
              }} aria-hidden="true">
                {profile.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 'var(--text-xl)', letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>
                  {profile.name}
                </div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-4)' }}>{profile.email}</div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-4)' }}>{profile.phone}</div>
              </div>
              <button
                className="btn btn-ghost btn-sm btn-icon"
                onClick={() => setEditing(v => !v)}
                aria-label={editing ? 'Cancel editing' : 'Edit profile'}
              >
                {editing ? <FiX size={15} /> : <FiEdit2 size={15} />}
              </button>
            </div>

            <div className="divider" style={{ marginBottom: 'var(--space-6)' }} />

            {editing ? (
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="pf-name">Full Name</label>
                  <input id="pf-name" className="form-input" value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="pf-address">Delivery Address</label>
                  <textarea id="pf-address" className="form-textarea" value={form.address}
                    onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                    placeholder="Your default delivery address" style={{ minHeight: '80px' }} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="pf-area">Area</label>
                  <select id="pf-area" className="form-select" value={form.area}
                    onChange={e => setForm(f => ({ ...f, area: e.target.value }))}>
                    <option value="">Select area</option>
                    {areas.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                  </select>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
                  <button className="btn btn-primary" type="submit" disabled={saving}>
                    <FiCheck size={15} /> {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={() => setEditing(false)}>Cancel</button>
                </div>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                <Field label="Delivery Address" value={profile.address} />
                <Field label="Area" value={[profile.area, profile.city].filter(Boolean).join(', ')} />
                <Field label="Member Since" value={new Date(profile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
