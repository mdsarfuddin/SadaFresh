import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register as registerApi } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthPage.css';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', address: '', area: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});

  const handleChange = e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(p => ({ ...p, [e.target.name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name)                          e.name     = 'Name is required';
    if (!form.email)                         e.email    = 'Email is required';
    if (!/^[6-9]\d{9}$/.test(form.phone))   e.phone    = 'Enter a valid 10-digit mobile number';
    if (form.password.length < 6)            e.password = 'Password must be at least 6 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const res = await registerApi(form);
      const { token, ...user } = res.data.data;
      login(user, token);
      toast.success(`Welcome to SadaFresh, ${user.name.split(' ')[0]}!`, {
        style: { background: 'var(--color-primary-800)', color: '#fff', fontWeight: 600 },
      });
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <Link to="/" className="auth-logo" aria-label="SadaFresh Home">
          <div className="auth-logo-mark" aria-hidden="true">🌿</div>
          <span className="auth-logo-text">Sada<span>Fresh</span></span>
        </Link>

        <h1 className="auth-title">Create your account</h1>
        <p className="auth-sub">Farm-fresh groceries delivered every morning — free to join</p>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="auth-form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name *</label>
              <input
                id="reg-name" name="name"
                className={`form-input ${errors.name ? 'error' : ''}`}
                placeholder="Rahul Sharma"
                value={form.name} onChange={handleChange}
                autoComplete="name"
              />
              {errors.name && <div className="form-error" role="alert">{errors.name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">Mobile Number *</label>
              <input
                id="reg-phone" name="phone"
                className={`form-input ${errors.phone ? 'error' : ''}`}
                placeholder="9876543210" maxLength={10}
                value={form.phone} onChange={handleChange}
                autoComplete="tel" inputMode="numeric"
              />
              {errors.phone && <div className="form-error" role="alert">{errors.phone}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">Email Address *</label>
            <input
              id="reg-email" name="email" type="email"
              className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="you@example.com"
              value={form.email} onChange={handleChange}
              autoComplete="email"
            />
            {errors.email && <div className="form-error" role="alert">{errors.email}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">Password *</label>
            <input
              id="reg-password" name="password" type="password"
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="At least 6 characters"
              value={form.password} onChange={handleChange}
              autoComplete="new-password"
            />
            {errors.password && <div className="form-error" role="alert">{errors.password}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-address">
              Delivery Address <span style={{ color: 'var(--color-text-4)', fontWeight: 400 }}>(optional)</span>
            </label>
            <textarea
              id="reg-address" name="address"
              className="form-textarea"
              placeholder="Flat no., Building, Street, Colony…"
              value={form.address} onChange={handleChange}
              style={{ minHeight: '72px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-area">Area</label>
            <select
              id="reg-area" name="area"
              className="form-select"
              value={form.area} onChange={handleChange}
            >
              <option value="">Select your area</option>
              <option value="Salt Lake">Salt Lake, Kolkata</option>
              <option value="New Town">New Town, Kolkata</option>
            </select>
          </div>

          <button
            className="btn btn-primary btn-block btn-lg"
            type="submit" disabled={loading}
            style={{ marginTop: 'var(--space-2)' }}
          >
            {loading ? 'Creating Account…' : 'Create Free Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
