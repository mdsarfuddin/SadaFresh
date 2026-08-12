import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Layouts
import CustomerLayout from './components/layout/CustomerLayout';
import AdminLayout    from './components/layout/AdminLayout';

// Customer pages
import HomePage        from './pages/customer/HomePage';
import ShopPage        from './pages/customer/ShopPage';
import ProductPage     from './pages/customer/ProductPage';
import CartPage        from './pages/customer/CartPage';
import CheckoutPage    from './pages/customer/CheckoutPage';
import OrdersPage      from './pages/customer/OrdersPage';
import OrderDetailPage from './pages/customer/OrderDetailPage';
import ProfilePage     from './pages/customer/ProfilePage';
import FeedbackPage    from './pages/customer/FeedbackPage';
import SupportPage     from './pages/customer/SupportPage';

// Auth pages
import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Admin pages
import AdminDashboard  from './pages/admin/AdminDashboard';
import AdminProducts   from './pages/admin/AdminProducts';
import AdminOrders     from './pages/admin/AdminOrders';
import AdminPayments   from './pages/admin/AdminPayments';
import AdminCustomers  from './pages/admin/AdminCustomers';
import AdminFeedback   from './pages/admin/AdminFeedback';
import AdminDeliveries from './pages/admin/AdminDeliveries';
import AdminTickets    from './pages/admin/AdminTickets';

function PrivateRoute({ children }) {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;
  return isAdmin() ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                fontFamily: "'Plus Jakarta Sans', -apple-system, sans-serif",
                fontSize: '0.875rem',
                borderRadius: '0.75rem',
                boxShadow: '0 8px 32px rgba(28,28,30,.12)',
              },
            }}
          />
          <Routes>
            {/* Customer / Public */}
            <Route element={<CustomerLayout />}>
              <Route path="/"           element={<HomePage />} />
              <Route path="/shop"       element={<ShopPage />} />
              <Route path="/shop/:id"   element={<ProductPage />} />
              <Route path="/cart"       element={<CartPage />} />
              <Route path="/checkout"   element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />
              <Route path="/orders"     element={<PrivateRoute><OrdersPage /></PrivateRoute>} />
              <Route path="/orders/:id" element={<PrivateRoute><OrderDetailPage /></PrivateRoute>} />
              <Route path="/profile"    element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
              <Route path="/feedback"   element={<PrivateRoute><FeedbackPage /></PrivateRoute>} />
              <Route path="/support"    element={<PrivateRoute><SupportPage /></PrivateRoute>} />
            </Route>

            {/* Auth */}
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Admin */}
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index             element={<AdminDashboard />} />
              <Route path="products"   element={<AdminProducts />} />
              <Route path="orders"     element={<AdminOrders />} />
              <Route path="payments"   element={<AdminPayments />} />
              <Route path="customers"  element={<AdminCustomers />} />
              <Route path="feedback"   element={<AdminFeedback />} />
              <Route path="deliveries" element={<AdminDeliveries />} />
              <Route path="tickets"    element={<AdminTickets />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
