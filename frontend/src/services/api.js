import axios from 'axios';
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});
// Add token to every request
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
// Error handler
const handleError = (error) => {
    console.error('API Error:', error);
    if (error.response?.status === 401) {
        // Clear token on unauthorized
        localStorage.removeItem('token');
        window.location.href = '/login';
        return;
    }
    if (error.response?.status === 404) {
        throw new Error('Recurso no encontrado');
    }
    if (error.response?.status === 422) {
        throw new Error('Error de validación en los datos');
    }
    if (error.response?.status === 500) {
        throw new Error('Error del servidor');
    }
    throw error;
};
// Assets API
export const assetsAPI = {
    getAll: async (limit = 20, offset = 0, filters) => {
        try {
            const params = { limit, offset, ...filters };
            const response = await apiClient.get('/assets', { params });
            return response.data;
        }
        catch (error) {
            console.error('Failed to load assets:', error);
            return undefined;
        }
    },
    getById: async (id) => {
        try {
            const response = await apiClient.get(`/assets/${id}`);
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    search: async (query, limit = 20, offset = 0) => {
        try {
            const response = await apiClient.get('/assets/search/query', {
                params: { q: query, limit, offset },
            });
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    create: async (data) => {
        try {
            const response = await apiClient.post('/assets', data);
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    update: async (id, data) => {
        try {
            const response = await apiClient.put(`/assets/${id}`, data);
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    delete: async (id, reason) => {
        try {
            const params = reason ? { params: { reason } } : {};
            await apiClient.delete(`/assets/${id}`, params);
        }
        catch (error) {
            handleError(error);
        }
    },
    assignUser: async (id, userId) => {
        try {
            const response = await apiClient.patch(`/assets/${id}/assign`, null, {
                params: { user_id: userId },
            });
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    changeStatus: async (id, status) => {
        try {
            const response = await apiClient.patch(`/assets/${id}/status`, null, {
                params: { status },
            });
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    exportCSV: async (filters) => {
        try {
            const response = await apiClient.get('/assets/export/csv', {
                params: filters,
                responseType: 'blob',
            });
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    exportXLSX: async (filters) => {
        try {
            const response = await apiClient.get('/assets/export/xlsx', {
                params: filters,
                responseType: 'blob',
            });
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
};
// Locations API
export const locationsAPI = {
    getAll: async (limit = 20, offset = 0) => {
        try {
            const response = await apiClient.get('/locations', {
                params: { limit, offset },
            });
            return response.data;
        }
        catch (error) {
            console.error('Failed to load locations:', error);
            return undefined;
        }
    },
    getById: async (id) => {
        try {
            const response = await apiClient.get(`/locations/${id}`);
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    create: async (data) => {
        try {
            const response = await apiClient.post('/locations', data);
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    update: async (id, data) => {
        try {
            const response = await apiClient.put(`/locations/${id}`, data);
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    delete: async (id) => {
        try {
            await apiClient.delete(`/locations/${id}`);
        }
        catch (error) {
            handleError(error);
        }
    },
};
// Users API
export const usersAPI = {
    getAll: async (limit = 20, offset = 0) => {
        try {
            const response = await apiClient.get('/users', {
                params: { limit, offset },
            });
            return response.data;
        }
        catch (error) {
            console.error('Failed to load users:', error);
            return undefined;
        }
    },
    getById: async (id) => {
        try {
            const response = await apiClient.get(`/users/${id}`);
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    create: async (data) => {
        try {
            const response = await apiClient.post('/users', data);
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    update: async (id, data) => {
        try {
            const response = await apiClient.put(`/users/${id}`, data);
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    delete: async (id) => {
        try {
            await apiClient.delete(`/users/${id}`);
        }
        catch (error) {
            handleError(error);
        }
    },
};
// Audit Log API
export const auditLogAPI = {
    getAll: async (limit = 20, offset = 0, filters) => {
        try {
            const params = { limit, offset, ...filters };
            const response = await apiClient.get('/audit-log', { params });
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
    getEntityLogs: async (entityType, entityId, limit = 20, offset = 0) => {
        try {
            const response = await apiClient.get(`/audit-log/entity/${entityType}/${entityId}`, {
                params: { limit, offset },
            });
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
};
// Health API
export const healthAPI = {
    check: async () => {
        try {
            const response = await apiClient.get('/health');
            return response.data;
        }
        catch (error) {
            handleError(error);
        }
    },
};
