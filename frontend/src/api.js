
export const API_BASE = 'http://localhost:4000/api';
export const WS_URL = 'ws://localhost:4000';

export const SECTORS = [
  {
    id: 'HOSPITAL',
    label: 'Hospital',
    short: 'Healthcare',
    themeClass: 'theme-hospital',
    accent: '#0ea5a4',
    description: 'Consultation, laboratory, pharmacy and outpatient check-in queues.',
    services: ['General Consultation', 'Laboratory Test', 'Pharmacy', 'Appointment Check-in']
  },
  {
    id: 'BANK',
    label: 'Bank',
    short: 'Banking',
    themeClass: 'theme-bank',
    accent: '#4f46e5',
    description: 'Cash deposit, withdrawal, account opening and loan enquiry teller queues.',
    services: ['Cash Deposit', 'Cash Withdrawal', 'Account Opening', 'Loan Enquiry', 'Customer Support']
  },
  {
    id: 'MALL',
    label: 'Shopping Mall',
    short: 'Retail & Mall',
    themeClass: 'theme-mall',
    accent: '#ec4899',
    description: 'Billing counters, order pickup, product returns and customer service.',
    services: ['Billing Counter', 'Order Pickup', 'Returns & Exchange', 'Customer Service']
  }
];

const TOKEN_KEY = 'smartqueue_token';
const USER_KEY = 'smartqueue_user';

export const authStorage = {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
};

export async function apiRequest(path, options = {}) {
  const token = authStorage.getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}

export const api = {
  health: () => apiRequest('/health'),
  dashboard: () => apiRequest('/dashboard'),
  display: () => apiRequest('/display'),

  register: body =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  login: body =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  me: () => apiRequest('/auth/me'),

  tickets: sector =>
    apiRequest(`/tickets?sector=${encodeURIComponent(sector)}`),

  myTickets: () => apiRequest('/tickets/my'),

  trackToken: code =>
    apiRequest(`/tickets/track/${encodeURIComponent(code)}`),

  createTicket: body =>
    apiRequest('/tickets', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  callNext: body =>
    apiRequest('/tickets/call-next', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  ticketAction: (id, verb, body = {}) =>
    apiRequest(`/tickets/${id}/${verb}`, {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  counters: (sector, includeInactive = false) => {
    const params = new URLSearchParams();

    if (sector) params.set('sector', sector);
    if (includeInactive) params.set('includeInactive', 'true');

    return apiRequest(`/counters?${params.toString()}`);
  },

  createCounter: body =>
    apiRequest('/counters', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  toggleCounter: id =>
    apiRequest(`/counters/${id}/toggle`, {
      method: 'POST'
    }),

  waitEstimate: (sector, priority = 'NORMAL') =>
    apiRequest(
      `/wait/${encodeURIComponent(sector)}?priority=${encodeURIComponent(priority)}`
    ),

  adminAnalytics: () => apiRequest('/admin/analytics'),

  myNotifications: () => apiRequest('/notifications/my'),

  markNotificationRead: id =>
    apiRequest(`/notifications/${id}/read`, {
      method: 'PATCH'
    }),

  submitFeedback: (id, body) =>
    apiRequest(`/tickets/${id}/feedback`, {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  myAppointments: () => apiRequest('/appointments/my'),

  createAppointment: body =>
    apiRequest('/appointments', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  sectorAppointments: sector =>
    apiRequest(`/appointments/sector/${encodeURIComponent(sector)}`),

  // Staff appointment check-in
  checkInAppointment: id =>
    apiRequest(`/appointments/${id}/check-in`, {
      method: 'POST'
    })
};
