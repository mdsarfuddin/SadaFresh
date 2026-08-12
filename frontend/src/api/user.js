import api from './axios';

export const getProfile    = ()     => api.get('/users/profile');
export const updateProfile = (data) => api.put('/users/profile', data);
export const submitFeedback = (data) => api.post('/feedback', data);
export const getMyFeedback  = ()     => api.get('/feedback/mine');
export const createTicket   = (data) => api.post('/support/tickets', data);
export const getMyTickets   = ()     => api.get('/support/tickets/mine');
