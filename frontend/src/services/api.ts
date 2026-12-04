import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios'
import type { APIResponse, APIError } from '@types'
import { APP_CONFIG } from '@constants'

class APIService {
  private client: AxiosInstance
  private ws: WebSocket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private messageHandlers: Map<string, (data: unknown) => void> = new Map()

  constructor() {
    this.client = axios.create({
      baseURL: APP_CONFIG.apiBaseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('vfo_auth_token')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<APIResponse<unknown>>) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('vfo_auth_token')
          window.location.href = '/login'
        }
        return Promise.reject(this.formatError(error))
      }
    )
  }

  private formatError(error: AxiosError): APIError {
    if (error.response?.data) {
      return error.response.data.error || {
        code: 'UNKNOWN_ERROR',
        message: error.response.data.message || error.message,
      }
    }
    return {
      code: error.code || 'NETWORK_ERROR',
      message: error.message,
    }
  }

  async get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
    const response = await this.client.get<APIResponse<T>>(url, { params })
    if (!response.data.success) {
      throw response.data.error
    }
    return response.data.data as T
  }

  async post<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.post<APIResponse<T>>(url, data)
    if (!response.data.success) {
      throw response.data.error
    }
    return response.data.data as T
  }

  async put<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.put<APIResponse<T>>(url, data)
    if (!response.data.success) {
      throw response.data.error
    }
    return response.data.data as T
  }

  async patch<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.patch<APIResponse<T>>(url, data)
    if (!response.data.success) {
      throw response.data.error
    }
    return response.data.data as T
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<APIResponse<T>>(url)
    if (!response.data.success) {
      throw response.data.error
    }
    return response.data.data as T
  }

  connectWebSocket(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(APP_CONFIG.wsUrl)
        
        this.ws.onopen = () => {
          console.log('WebSocket connected')
          this.reconnectAttempts = 0
          this.authenticateWebSocket()
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data)
            this.handleWebSocketMessage(message)
          } catch (e) {
            console.error('Failed to parse WebSocket message:', e)
          }
        }

        this.ws.onclose = () => {
          console.log('WebSocket disconnected')
          this.attemptReconnect()
        }

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error)
          if (this.reconnectAttempts === 0) {
            reject(error)
          }
        }
      } catch (error) {
        reject(error)
      }
    })
  }

  private authenticateWebSocket() {
    const token = localStorage.getItem('vfo_auth_token')
    if (token && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'AUTH',
        payload: { token },
        timestamp: new Date().toISOString(),
      }))
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)
      console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`)
      setTimeout(() => this.connectWebSocket(), delay)
    }
  }

  private handleWebSocketMessage(message: { type: string; payload: unknown; timestamp: string }) {
    const handler = this.messageHandlers.get(message.type)
    if (handler) {
      handler(message.payload)
    }
  }

  onMessage(type: string, handler: (data: unknown) => void) {
    this.messageHandlers.set(type, handler)
  }

  offMessage(type: string) {
    this.messageHandlers.delete(type)
  }

  sendMessage(type: string, payload: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type,
        payload,
        timestamp: new Date().toISOString(),
      }))
    }
  }

  disconnectWebSocket() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }

  setAuthToken(token: string) {
    localStorage.setItem('vfo_auth_token', token)
  }

  clearAuthToken() {
    localStorage.removeItem('vfo_auth_token')
  }

  getAuthToken(): string | null {
    return localStorage.getItem('vfo_auth_token')
  }
}

export const api = new APIService()

export const marketAPI = {
  getPairs: () => api.get<{ symbol: string; name: string }[]>('/market/pairs'),
  getPair: (symbol: string) => api.get<unknown>(`/market/pairs/${symbol}`),
  getCandles: (symbol: string, timeframe: string, count: number) => 
    api.get<unknown>(`/market/candles/${symbol}`, { params: { timeframe, count } }),
  getTick: (symbol: string) => api.get<unknown>(`/market/tick/${symbol}`),
  subscribe: (symbols: string[]) => api.post('/market/subscribe', { symbols }),
  unsubscribe: (symbols: string[]) => api.post('/market/unsubscribe', { symbols }),
}

export const tradingAPI = {
  getAccounts: () => api.get<unknown[]>('/trading/accounts'),
  getAccount: (id: string) => api.get<unknown>(`/trading/accounts/${id}`),
  getPositions: (accountId: string) => api.get<unknown[]>(`/trading/accounts/${accountId}/positions`),
  getOrders: (accountId: string) => api.get<unknown[]>(`/trading/accounts/${accountId}/orders`),
  getHistory: (accountId: string, params?: { from?: string; to?: string; symbol?: string }) =>
    api.get<unknown[]>(`/trading/accounts/${accountId}/history`, { params }),
  createOrder: (accountId: string, order: unknown) => 
    api.post<unknown>(`/trading/accounts/${accountId}/orders`, order),
  modifyOrder: (accountId: string, orderId: string, data: unknown) =>
    api.patch<unknown>(`/trading/accounts/${accountId}/orders/${orderId}`, data),
  cancelOrder: (accountId: string, orderId: string) =>
    api.delete<unknown>(`/trading/accounts/${accountId}/orders/${orderId}`),
  closePosition: (accountId: string, positionId: string) =>
    api.post<unknown>(`/trading/accounts/${accountId}/positions/${positionId}/close`),
  modifyPosition: (accountId: string, positionId: string, data: unknown) =>
    api.patch<unknown>(`/trading/accounts/${accountId}/positions/${positionId}`, data),
}

export const analysisAPI = {
  getReports: (params?: { pair?: string; timeframe?: string; type?: string }) =>
    api.get<unknown[]>('/analysis/reports', { params }),
  getReport: (id: string) => api.get<unknown>(`/analysis/reports/${id}`),
  createReport: (data: unknown) => api.post<unknown>('/analysis/reports', data),
  getTechnicalIndicators: (symbol: string, timeframe: string, indicators: string[]) =>
    api.get<unknown>('/analysis/technical', { params: { symbol, timeframe, indicators: indicators.join(',') } }),
  getFundamentalData: (currency: string) => api.get<unknown>(`/analysis/fundamental/${currency}`),
  getEconomicCalendar: (params?: { from?: string; to?: string; impact?: string }) =>
    api.get<unknown[]>('/analysis/calendar', { params }),
  getNews: (params?: { currencies?: string; impact?: string; limit?: number }) =>
    api.get<unknown[]>('/analysis/news', { params }),
}

export const riskAPI = {
  getSettings: () => api.get<unknown>('/risk/settings'),
  updateSettings: (settings: unknown) => api.put<unknown>('/risk/settings', settings),
  validateOrder: (order: unknown) => api.post<unknown>('/risk/validate', order),
  calculatePositionSize: (params: { accountId: string; symbol: string; riskPercent: number; stopLoss: number }) =>
    api.get<unknown>('/risk/position-size', { params }),
  getRiskMetrics: (accountId: string) => api.get<unknown>(`/risk/metrics/${accountId}`),
}

export const employeeAPI = {
  getEmployees: () => api.get<unknown[]>('/employees'),
  getEmployee: (id: string) => api.get<unknown>(`/employees/${id}`),
  updateEmployee: (id: string, data: unknown) => api.patch<unknown>(`/employees/${id}`, data),
  assignTask: (employeeId: string, task: unknown) => api.post<unknown>(`/employees/${employeeId}/tasks`, task),
  getTasks: (employeeId?: string) => api.get<unknown[]>('/tasks', { params: { employeeId } }),
  updateTask: (taskId: string, data: unknown) => api.patch<unknown>(`/tasks/${taskId}`, data),
  sendMessage: (conversationId: string, message: unknown) => api.post<unknown>(`/conversations/${conversationId}/messages`, message),
  getConversations: () => api.get<unknown[]>('/conversations'),
  getMessages: (conversationId: string) => api.get<unknown[]>(`/conversations/${conversationId}/messages`),
  createMeeting: (data: unknown) => api.post<unknown>('/meetings', data),
  getMeetings: () => api.get<unknown[]>('/meetings'),
}

export const portfolioAPI = {
  getSummary: (accountId: string) => api.get<unknown>(`/portfolio/${accountId}/summary`),
  getPerformance: (accountId: string, params?: { from?: string; to?: string }) =>
    api.get<unknown>(`/portfolio/${accountId}/performance`, { params }),
  getByPair: (accountId: string) => api.get<unknown[]>(`/portfolio/${accountId}/by-pair`),
  getByStrategy: (accountId: string) => api.get<unknown[]>(`/portfolio/${accountId}/by-strategy`),
  exportReport: (accountId: string, format: 'pdf' | 'excel' | 'csv') =>
    api.get<Blob>(`/portfolio/${accountId}/export`, { params: { format }, responseType: 'blob' }),
}

export const authAPI = {
  login: (email: string, password: string) => api.post<{ token: string; user: unknown }>('/auth/login', { email, password }),
  register: (data: unknown) => api.post<{ token: string; user: unknown }>('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  refreshToken: () => api.post<{ token: string }>('/auth/refresh'),
  getProfile: () => api.get<unknown>('/auth/profile'),
  updateProfile: (data: unknown) => api.patch<unknown>('/auth/profile', data),
  changePassword: (data: { current: string; new: string }) => api.post('/auth/password', data),
}