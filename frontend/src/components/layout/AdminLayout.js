import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiGrid, FiPackage, FiShoppingBag, FiDollarSign,
  FiUsers, FiMessageSquare, FiTruck, FiHelpCircle,
  FiLogOut, FiMenu, FiX, FiHome,
} from 'react-icons/fi';
import './AdminLayout.css';

const NAV = [
  { path: '/admin',            label: 'Dashboard',  icon: <FiGrid /> },
  { path: '/admin/orders',     label: 'Orders',     icon: <FiShoppingBag /> },
  { path: '/admin/payments',   label: 'Payments',   icon: <FiDollarSign /> },
  { path: '/admin/products',   label: 'Products',   icon: <FiPackage /> },
  { path: '/admin/deliveries', label: 'Deliveries', icon: <FiTruck /> },
  { path: '/admin/customers',  label: 'Customers',  icon: <FiUsers /> },
  { path: '/admin/feedback',   label: 'Feedback',   icon: <FiMessageSquare /> },
  { path: '/admin/tickets',    label: 'Support',    icon: <FiHelpCircle /> },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) =>
    path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(path);

  const currentLabel = NAV.find(n => isActive(n.path))?.label || 'Dashboard';

  return (
    <div className={`admin-layout${collapsed ? ' collapsed' : ''}`}>
      {/* Sidebar */}
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-mark" aria-hidden="true">🌿</div>
            {!collapsed && <span className="sidebar-logo-text">Sada<span>Fresh</span></span>}
          </div>
          {!collapsed && <span className="sidebar-role-badge">Admin</span>}
          <button
            className="sidebar-toggle"
            onClick={() => setCollapsed(v => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <FiMenu size={15} /> : <FiX size={15} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-link${isActive(item.path) ? ' active' : ''}`}
              title={collapsed ? item.label : undefined}
              aria-current={isActive(item.path) ? 'page' : undefined}
            >
              <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
              {!collapsed && <span className="sidebar-link-label">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link
            to="/"
            className="sidebar-link"
            title={collapsed ? 'Storefront' : undefined}
          >
            <span className="sidebar-icon" aria-hidden="true"><FiHome /></span>
            {!collapsed && <span className="sidebar-link-label">Storefront</span>}
          </Link>
          <button
            className="sidebar-link sidebar-logout"
            onClick={handleLogout}
            title={collapsed ? 'Sign Out' : undefined}
            aria-label="Sign out"
          >
            <span className="sidebar-icon" aria-hidden="true"><FiLogOut /></span>
            {!collapsed && <span className="sidebar-link-label">Sign Out</span>}
          </button>

          {!collapsed && user && (
            <div className="sidebar-user">
              <div className="sidebar-user-avatar" aria-hidden="true">
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div className="sidebar-user-info">
                <div className="sidebar-user-name">{user.name}</div>
                <div className="sidebar-user-email">{user.email}</div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-title">{currentLabel}</div>
          <div className="topbar-date">
            {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
