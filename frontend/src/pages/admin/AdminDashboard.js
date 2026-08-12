import React, { useEffect, useState } from 'react';
import { getDashboard } from '../../api/admin';
import { Link } from 'react-router-dom';
import { FiShoppingBag, FiDollarSign, FiUsers, FiPackage, FiTruck, FiAlertCircle } from 'react-icons/fi';
import './Admin.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboard().then(r => setStats(r.data.data));
  }, []);

  if (!stats) return <div className="spinner-wrap"><div className="spinner" /></div>;

  const cards = [
    { label: 'Total Orders',     value: stats.totalOrders,     icon: <FiShoppingBag />, color: 'blue',   link: '/admin/orders' },
    { label: 'Pending Orders',   value: stats.pendingOrders,   icon: <FiAlertCircle />, color: 'orange', link: '/admin/orders?status=PENDING' },
    { label: 'Confirmed',        value: stats.confirmedOrders, icon: <FiPackage />,     color: 'green',  link: '/admin/orders?status=CONFIRMED' },
    { label: 'Delivered Today',  value: stats.deliveredOrders, icon: <FiTruck />,       color: 'teal',   link: '/admin/orders?status=DELIVERED' },
    { label: 'Total Customers',  value: stats.totalCustomers,  icon: <FiUsers />,       color: 'purple', link: '/admin/customers' },
    { label: 'Pending Payments', value: stats.pendingPayments, icon: <FiDollarSign />,  color: 'red',    link: '/admin/payments' },
  ];

  return (
    <div>
      <div className="admin-page-title">Dashboard</div>
      <p className="admin-page-sub">
        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </p>

      {/* Revenue */}
      <div className="revenue-card">
        <div>
          <div className="revenue-label">Today's Revenue</div>
          <div className="revenue-amount">₹{Number(stats.todayRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
        </div>
        <div className="revenue-icon" aria-hidden="true">💰</div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        {cards.map((c, i) => (
          <Link to={c.link} key={i} className={`stat-card stat-${c.color}`}>
            <div className="stat-icon" aria-hidden="true">{c.icon}</div>
            <div>
              <div className="stat-value">{c.value ?? '—'}</div>
              <div className="stat-label">{c.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-grid">
          <Link to="/admin/payments" className="action-btn action-btn-orange">
            <FiDollarSign size={16} /> Verify Payments
            {stats.pendingPayments > 0 && (
              <span className="action-badge">{stats.pendingPayments}</span>
            )}
          </Link>
          <Link to="/admin/orders"    className="action-btn action-btn-blue">
            <FiShoppingBag size={16} /> Manage Orders
          </Link>
          <Link to="/admin/products"  className="action-btn action-btn-green">
            <FiPackage size={16} /> Update Products
          </Link>
          <Link to="/admin/deliveries" className="action-btn action-btn-teal">
            <FiTruck size={16} /> Deliveries
          </Link>
        </div>
      </div>

      {/* Schedule */}
      <div className="admin-info-box">
        <h4>📋 Today's Schedule</h4>
        <ul>
          <li>Order window: <strong>9:30 AM – 7:30 PM</strong></li>
          <li>Orders lock at: <strong>7:30 PM</strong></li>
          <li>Payment deadline: <strong>7:45 PM</strong></li>
          <li>Delivery window: <strong>6:00 AM – 9:00 AM tomorrow</strong></li>
        </ul>
      </div>
    </div>
  );
}
