import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../../api/orders';
import OrderStatusBadge from '../../components/ui/OrderStatusBadge';
import { FiPackage, FiArrowRight } from 'react-icons/fi';

export default function OrdersPage() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders()
      .then(r => setOrders(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div className="sf-container" style={{ paddingBlock: 'clamp(2rem,4vw,3.5rem)', background: 'var(--color-bg)', minHeight: '60vh' }}>
      <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 'var(--space-2)' }}>
        My Orders
      </h1>
      <p style={{ color: 'var(--color-text-3)', fontSize: 'var(--text-sm)', marginBottom: 'clamp(1.5rem,3vw,2.5rem)' }}>
        Your order history
      </p>

      {orders.length === 0 ? (
        <div className="empty-state">
          <FiPackage size={56} aria-hidden="true" />
          <h3>No orders yet</h3>
          <p>Place your first order to get farm-fresh groceries tomorrow morning.</p>
          <Link to="/shop" className="btn btn-primary btn-lg mt-4">Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {orders.map(order => (
            <div key={order.id} className="card" style={{ border: '1px solid var(--color-border)' }}>
              <div className="card-body" style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 'var(--space-4)',
              }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', marginBottom: 'var(--space-1)', letterSpacing: '-0.02em' }}>
                    #{order.orderNumber}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)', marginBottom: '0.2rem' }}>
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                  {order.deliveryDate && (
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-4)' }}>
                      Delivery: {new Date(order.deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {order.deliverySlot}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: 'var(--text-xl)', letterSpacing: '-0.03em', marginBottom: 'var(--space-1)' }}>
                      ₹{Number(order.totalAmount).toFixed(2)}
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <Link to={`/orders/${order.id}`} className="btn btn-ghost btn-sm">
                    Details <FiArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
