import React from 'react';

const statusConfig = {
  PENDING:          { label: 'Pending',          cls: 'badge-yellow' },
  LOCKED:           { label: 'Locked',           cls: 'badge-orange' },
  PAYMENT_PENDING:  { label: 'Awaiting Payment', cls: 'badge-orange' },
  CONFIRMED:        { label: 'Confirmed',        cls: 'badge-blue'   },
  PACKED:           { label: 'Packed',           cls: 'badge-blue'   },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', cls: 'badge-green'  },
  DELIVERED:        { label: 'Delivered',        cls: 'badge-green'  },
  CANCELLED:        { label: 'Cancelled',        cls: 'badge-red'    },
};

export default function OrderStatusBadge({ status }) {
  const cfg = statusConfig[status] || { label: status, cls: 'badge-gray' };
  return <span className={`badge ${cfg.cls}`}>{cfg.label}</span>;
}
