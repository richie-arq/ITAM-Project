import axios, { AxiosError, AxiosInstance } from 'axios'
import { Asset, Location, User, AuditLog, PaginatedResponse, HealthResponse, Area } from '../types'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api'

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Error handler
const handleError = (error: any) => {
  console.error('API Error:', error)
  if (error.response?.status === 401) {
    // Clear token on unauthorized
    localStorage.removeItem('token')
    window.location.href = '/login'
    return
  }
  if (error.response?.status === 404) {
    throw new Error('Recurso no encontrado')
  }
  if (error.response?.status === 422) {
    throw new Error('Error de validación en los datos')
  }
  if (error.response?.status === 500) {
    throw new Error('Error del servidor')
  }
  throw error
}

// Assets API
export const assetsAPI = {
  getAll: async (limit = 20, offset = 0, filters?: Record<string, any>) => {
    try {
      const params = { limit, offset, ...filters }
      const response = await apiClient.get<PaginatedResponse<Asset>>('/assets', { params })
      return response.data
    } catch (error) {
      console.error('Failed to load assets:', error)
      return undefined
    }
  },

  getById: async (id: number) => {
    try {
      const response = await apiClient.get<Asset>(`/assets/${id}`)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  search: async (query: string, limit = 20, offset = 0) => {
    try {
      const response = await apiClient.get<PaginatedResponse<Asset>>('/assets/search/query', {
        params: { q: query, limit, offset },
      })
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  create: async (data: Partial<Asset>) => {
    try {
      const response = await apiClient.post<Asset>('/assets', data)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  update: async (id: number, data: Partial<Asset>) => {
    try {
      const response = await apiClient.put<Asset>(`/assets/${id}`, data)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  delete: async (id: number, reason?: string) => {
    try {
      const params = reason ? { params: { reason } } : {}
      await apiClient.delete(`/assets/${id}`, params)
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  assignUser: async (id: number, userId?: number) => {
    try {
      const response = await apiClient.patch<Asset>(`/assets/${id}/assign`, null, {
        params: { user_id: userId },
      })
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  changeStatus: async (id: number, status: string) => {
    try {
      const response = await apiClient.patch<Asset>(`/assets/${id}/status`, null, {
        params: { status },
      })
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  exportCSV: async (filters?: Record<string, any>) => {
    try {
      const response = await apiClient.get('/assets/export/csv', {
        params: filters,
        responseType: 'blob',
      })
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  exportXLSX: async (filters?: Record<string, any>) => {
    try {
      const response = await apiClient.get('/assets/export/xlsx', {
        params: filters,
        responseType: 'blob',
      })
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },
}

// Locations API
export const locationsAPI = {
  getAll: async (limit = 20, offset = 0) => {
    try {
      const response = await apiClient.get<PaginatedResponse<Location>>('/locations', {
        params: { limit, offset },
      })
      return response.data
    } catch (error) {
      console.error('Failed to load locations:', error)
      return undefined
    }
  },

  getById: async (id: number) => {
    try {
      const response = await apiClient.get<Location>(`/locations/${id}`)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  create: async (data: Partial<Location>) => {
    try {
      const response = await apiClient.post<Location>('/locations', data)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  update: async (id: number, data: Partial<Location>) => {
    try {
      const response = await apiClient.put<Location>(`/locations/${id}`, data)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  delete: async (id: number) => {
    try {
      await apiClient.delete(`/locations/${id}`)
    } catch (error) {
      handleError(error as AxiosError)
    }
  },
}

// Users API
export const usersAPI = {
  getAll: async (limit = 20, offset = 0) => {
    try {
      const response = await apiClient.get<PaginatedResponse<User>>('/users', {
        params: { limit, offset },
      })
      return response.data
    } catch (error) {
      console.error('Failed to load users:', error)
      return undefined
    }
  },

  getById: async (id: number) => {
    try {
      const response = await apiClient.get<User>(`/users/${id}`)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  create: async (data: Partial<User>) => {
    try {
      const response = await apiClient.post<User>('/users', data)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  update: async (id: number, data: Partial<User>) => {
    try {
      const response = await apiClient.put<User>(`/users/${id}`, data)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  delete: async (id: number) => {
    try {
      await apiClient.delete(`/users/${id}`)
    } catch (error) {
      handleError(error as AxiosError)
    }
  },
}

// Audit Log API
export const auditLogAPI = {
  getAll: async (limit = 20, offset = 0, filters?: Record<string, any>) => {
    try {
      const params = { limit, offset, ...filters }
      const response = await apiClient.get<PaginatedResponse<AuditLog>>('/audit-log', { params })
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  getEntityLogs: async (entityType: string, entityId: number, limit = 20, offset = 0) => {
    try {
      const response = await apiClient.get<PaginatedResponse<AuditLog>>(
        `/audit-log/entity/${entityType}/${entityId}`,
        {
          params: { limit, offset },
        }
      )
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },
}

// Areas API
export const areasAPI = {
  getAll: async (limit = 20, offset = 0) => {
    try {
      const response = await apiClient.get<PaginatedResponse<Area>>('/areas', {
        params: { limit, offset },
      })
      return response.data
    } catch (error) {
      console.error('Failed to load areas:', error)
      return undefined
    }
  },

  getById: async (id: number) => {
    try {
      const response = await apiClient.get<Area>(`/areas/${id}`)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  create: async (data: Partial<Area>) => {
    try {
      const response = await apiClient.post<Area>('/areas', data)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  update: async (id: number, data: Partial<Area>) => {
    try {
      const response = await apiClient.put<Area>(`/areas/${id}`, data)
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },

  delete: async (id: number) => {
    try {
      await apiClient.delete(`/areas/${id}`)
    } catch (error) {
      handleError(error as AxiosError)
    }
  },
}

// Health API
export const healthAPI = {
  check: async () => {
    try {
      const response = await apiClient.get<HealthResponse>('/health')
      return response.data
    } catch (error) {
      handleError(error as AxiosError)
    }
  },
}
