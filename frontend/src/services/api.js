import axios from 'axios';

const API_BASE = 'http://localhost:8080/api';

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Diseases
export const diseaseAPI = {
  getAll: () => api.get('/diseases'),
  getById: (id) => api.get(`/diseases/${id}`),
  getByCrop: (crop) => api.get(`/diseases/crop/${crop}`),
  getBySeverity: (s) => api.get(`/diseases/severity/${s}`),
  getActive: () => api.get('/diseases/active'),
  create: (data) => api.post('/diseases', data),
  update: (id, data) => api.put(`/diseases/${id}`, data),
  delete: (id) => api.delete(`/diseases/${id}`),
};

// Weather
export const weatherAPI = {
  getAll: () => api.get('/weather'),
  getByDistrict: (d) => api.get(`/weather/district/${d}`),
  getLatest: (d) => api.get(`/weather/district/${d}/latest`),
  create: (data) => api.post('/weather', data),
  update: (id, data) => api.put(`/weather/${id}`, data),
  delete: (id) => api.delete(`/weather/${id}`),
};

// Soil
export const soilAPI = {
  getAll: () => api.get('/soil'),
  getById: (id) => api.get(`/soil/${id}`),
  getByFarmer: (fid) => api.get(`/soil/farmer/${fid}`),
  create: (data) => api.post('/soil', data),
  update: (id, data) => api.put(`/soil/${id}`, data),
  delete: (id) => api.delete(`/soil/${id}`),
};

// Market
export const marketAPI = {
  getAll: () => api.get('/market'),
  getByCrop: (c) => api.get(`/market/crop/${c}`),
  getByDistrict: (d) => api.get(`/market/district/${d}`),
  create: (data) => api.post('/market', data),
  update: (id, data) => api.put(`/market/${id}`, data),
  delete: (id) => api.delete(`/market/${id}`),
};

// Irrigation
export const irrigationAPI = {
  getAll: () => api.get('/irrigation'),
  getByFarmer: (fid) => api.get(`/irrigation/farmer/${fid}`),
  getPending: (fid) => api.get(`/irrigation/farmer/${fid}/pending`),
  create: (data) => api.post('/irrigation', data),
  update: (id, data) => api.put(`/irrigation/${id}`, data),
  delete: (id) => api.delete(`/irrigation/${id}`),
};

// Consultations
export const consultationAPI = {
  getAll: () => api.get('/consultations'),
  getByFarmer: (fid) => api.get(`/consultations/farmer/${fid}`),
  getPending: () => api.get('/consultations/pending'),
  create: (data) => api.post('/consultations', data),
  respond: (id, data) => api.put(`/consultations/${id}/respond`, data),
  delete: (id) => api.delete(`/consultations/${id}`),
};

export default api;

// Crops
export const cropAPI = {
  getAll: () => api.get('/crops'),
  getById: (id) => api.get(`/crops/${id}`),
  getByFarmer: (fid) => api.get(`/crops/farmer/${fid}`),
  getGrowing: (fid) => api.get(`/crops/farmer/${fid}/growing`),
  getByStatus: (s) => api.get(`/crops/status/${s}`),
  getBySeason: (s) => api.get(`/crops/season/${s}`),
  create: (data) => api.post('/crops', data),
  update: (id, data) => api.put(`/crops/${id}`, data),
  delete: (id) => api.delete(`/crops/${id}`),
};

// Inventory
export const inventoryAPI = {
  getAll: () => api.get('/inventory'),
  getById: (id) => api.get(`/inventory/${id}`),
  getByFarmer: (fid) => api.get(`/inventory/farmer/${fid}`),
  getByCategory: (c) => api.get(`/inventory/category/${c}`),
  getLowStock: (fid) => api.get(`/inventory/farmer/${fid}/low-stock`),
  search: (name) => api.get(`/inventory/search?name=${name}`),
  create: (data) => api.post('/inventory', data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  adjust: (id, adjustment, reason) => api.patch(`/inventory/${id}/adjust`, { adjustment, reason }),
  delete: (id) => api.delete(`/inventory/${id}`),
};

// Crops
export const cropAPI = {
  getAll: () => api.get('/crops'),
  getById: (id) => api.get(`/crops/${id}`),
  getByFarmer: (fid) => api.get(`/crops/farmer/${fid}`),
  getByStatus: (s) => api.get(`/crops/status/${s}`),
  create: (data) => api.post('/crops', data),
  update: (id, data) => api.put(`/crops/${id}`, data),
  recordYield: (id, data) => api.put(`/crops/${id}/yield`, data),
  delete: (id) => api.delete(`/crops/${id}`),
};

// Farmers (profile, plots, transactions)
export const farmerAPI = {
  getAll: () => api.get('/farmers'),
  getById: (id) => api.get(`/farmers/${id}`),
  update: (id, data) => api.put(`/farmers/${id}`, data),
  delete: (id) => api.delete(`/farmers/${id}`),
  // Plots
  addPlot: (fid, data) => api.post(`/farmers/${fid}/plots`, data),
  getPlots: (fid) => api.get(`/farmers/${fid}/plots`),
  updatePlot: (pid, data) => api.put(`/farmers/plots/${pid}`, data),
  deletePlot: (pid) => api.delete(`/farmers/plots/${pid}`),
  // Transactions
  addTransaction: (fid, data) => api.post(`/farmers/${fid}/transactions`, data),
  getTransactions: (fid) => api.get(`/farmers/${fid}/transactions`),
  getSummary: (fid) => api.get(`/farmers/${fid}/transactions/summary`),
  deleteTransaction: (tid) => api.delete(`/farmers/transactions/${tid}`),
};

// Inventory
export const inventoryAPI = {
  getAllItems: () => api.get('/inventory/items'),
  getItemsByFarmer: (fid) => api.get(`/inventory/items/farmer/${fid}`),
  getLowStock: (fid) => api.get(`/inventory/items/farmer/${fid}/low-stock`),
  createItem: (data) => api.post('/inventory/items', data),
  updateItem: (id, data) => api.put(`/inventory/items/${id}`, data),
  deleteItem: (id) => api.delete(`/inventory/items/${id}`),
  // Transactions
  getAllTx: () => api.get('/inventory/transactions'),
  getTxByFarmer: (fid) => api.get(`/inventory/transactions/farmer/${fid}`),
  getTxByItem: (iid) => api.get(`/inventory/transactions/item/${iid}`),
  recordTx: (data) => api.post('/inventory/transactions', data),
  deleteTx: (id) => api.delete(`/inventory/transactions/${id}`),
};

// Crops
export const cropAPI = {
  getAll: () => api.get('/crops'),
  getById: (id) => api.get(`/crops/${id}`),
  getByFarmer: (fid) => api.get(`/crops/farmer/${fid}`),
  getByStatus: (s) => api.get(`/crops/status/${s}`),
  create: (data) => api.post('/crops', data),
  update: (id, data) => api.put(`/crops/${id}`, data),
  delete: (id) => api.delete(`/crops/${id}`),
};

// Inventory
export const inventoryAPI = {
  getAll: () => api.get('/inventory'),
  getByFarmer: (fid) => api.get(`/inventory/farmer/${fid}`),
  getLowStock: (fid) => api.get(`/inventory/farmer/${fid}/low-stock`),
  getByCategory: (cat) => api.get(`/inventory/category/${cat}`),
  create: (data) => api.post('/inventory', data),
  recordUsage: (id, data) => api.post(`/inventory/${id}/use`, data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  delete: (id) => api.delete(`/inventory/${id}`),
};

// Farm Plots
export const plotAPI = {
  getAll: () => api.get('/plots'),
  getByFarmer: (fid) => api.get(`/plots/farmer/${fid}`),
  create: (data) => api.post('/plots', data),
  update: (id, data) => api.put(`/plots/${id}`, data),
  delete: (id) => api.delete(`/plots/${id}`),
};

// Transactions
export const transactionAPI = {
  getAll: () => api.get('/transactions'),
  getByFarmer: (fid) => api.get(`/transactions/farmer/${fid}`),
  getIncome: (fid) => api.get(`/transactions/farmer/${fid}/income`),
  getExpense: (fid) => api.get(`/transactions/farmer/${fid}/expense`),
  getSummary: (fid) => api.get(`/transactions/farmer/${fid}/summary`),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
};
