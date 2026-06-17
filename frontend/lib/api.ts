import axios from 'axios';
import { STORAGE_KEYS } from '../constants';
import { useAuthStore } from '../store/authStore';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor: Attach Auth Token and map PUT to PATCH
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    // Convert PUT to PATCH to align with backend NestJS controllers
    if (config.method?.toLowerCase() === 'put') {
      config.method = 'patch';
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Helper to recursively find user objects and flatten role from object to string
function sanitizeApiResponse(obj: any): any {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeApiResponse);
  }

  // If it's a user object with a nested role object, flatten it to role name string
  if ('email' in obj && 'role' in obj && obj.role && typeof obj.role === 'object' && 'name' in obj.role) {
    obj.role = obj.role.name;
  }

  // Combine firstName and lastName into name if name is missing for user objects
  if ('email' in obj && ('firstName' in obj || 'lastName' in obj) && !('name' in obj)) {
    obj.name = `${obj.firstName || ''} ${obj.lastName || ''}`.trim();
  }

  // Recursively sanitize nested objects
  for (const key of Object.keys(obj)) {
    obj[key] = sanitizeApiResponse(obj[key]);
  }

  return obj;
}

// Response Interceptor: Handle errors and sanitize response data globally
apiClient.interceptors.response.use(
  (response) => {
    let data = response.data;
    
    // 1. Unpack NestJS response envelope { success, message, data }
    if (data && typeof data === 'object' && 'success' in data && 'data' in data) {
      data = data.data;
    }

    // 1.5. Extract items array from paginated response envelope { items, meta }
    if (data && typeof data === 'object' && 'items' in data && Array.isArray(data.items)) {
      data = data.items;
    }

    // 2. Map accessToken to token for compatibility
    if (data && typeof data === 'object') {
      if ('accessToken' in data && !('token' in data)) {
        data.token = data.accessToken;
      }
    }

    // 3. Sanitize User roles
    data = sanitizeApiResponse(data);

    response.data = data;
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Check for 401 (Unauthorized) errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN) : null;
      
      if (refreshToken) {
        try {
          // Use raw axios to refresh the tokens to avoid interceptor loop/override
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
            headers: {
              Authorization: `Bearer ${refreshToken}`,
            },
          });
          
          const responseData = response.data?.data || response.data;
          const { accessToken, refreshToken: newRefreshToken } = responseData;
          
          if (accessToken && newRefreshToken) {
            if (typeof window !== 'undefined') {
              localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, accessToken);
              localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
            }
            
            // Update auth store with the new tokens
            useAuthStore.setState({
              token: accessToken,
              refreshToken: newRefreshToken,
              isAuthenticated: true,
            });
            
            // Retry the original request with the new access token
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            }
            return apiClient(originalRequest);
          }
        } catch (refreshError) {
          console.error('Failed to refresh access token:', refreshError);
        }
      }
      
      // If refresh token is missing or refresh request failed, clear auth and redirect to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER_ROLE);
        
        // Reset auth store
        useAuthStore.setState({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          error: null,
          isLoading: false,
        });
        
        // Redirect to login page
        window.location.href = '/login';
      }
    }

    // Extract server error message if available
    if (error.response?.data && typeof error.response.data === 'object') {
      const serverMessage = error.response.data.message;
      if (serverMessage) {
        error.message = serverMessage;
      }
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
