import api from './axios';

export const placeOrder    = (data)         => api.post('/orders', data);
export const updateOrder   = (id, data)     => api.put(`/orders/${id}`, data);
export const getMyOrders   = ()             => api.get('/orders');
export const getOrder      = (id)           => api.get(`/orders/${id}`);
export const getPayment    = (orderId)      => api.get(`/payments/order/${orderId}`);
export const submitPayment = (orderId, utr) => api.post(`/payments/order/${orderId}/submit`, { utrNumber: utr });
