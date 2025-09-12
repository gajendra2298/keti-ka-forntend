import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { getValidToken, clearAuthData } from '../utils/storage';
import { ApiError, ApiResponse } from '../types/api';
import { API_CONFIG } from '../config/api';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.REQUEST.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await getValidToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error adding auth token to request:', error);
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors and token refresh
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any & { _retry?: boolean };

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Clear invalid auth data
        await clearAuthData();
        
        // You can dispatch a logout action here if needed
        // store.dispatch(logout());
        
        return Promise.reject(createApiError(error));
      } catch (clearError) {
        console.error('Error clearing auth data:', clearError);
        return Promise.reject(createApiError(error));
      }
    }

    // Handle other errors
    return Promise.reject(createApiError(error));
  }
);

/**
 * Create standardized API error
 */
function createApiError(error: AxiosError): ApiError {
  const apiError: ApiError = {
    message: 'An unexpected error occurred',
    statusCode: error.response?.status || 500,
    error: error.response?.statusText || 'Internal Server Error',
  };

  // Handle different error types
  if (error.response?.data) {
    const responseData = error.response.data as any;
    
    if (typeof responseData === 'string') {
      apiError.message = responseData;
    } else if (responseData.message) {
      apiError.message = responseData.message;
    } else if (responseData.error) {
      apiError.message = responseData.error;
    }
    
    if (responseData.details) {
      apiError.details = responseData.details;
    }
  } else if (error.request) {
    // Network error
    apiError.message = 'Network error. Please check your connection.';
    apiError.statusCode = 0;
  } else {
    // Request setup error
    apiError.message = error.message || 'Request failed';
  }

  return apiError;
}

/**
 * Generic API request function
 */
export async function apiRequest<T = any>(
  config: AxiosRequestConfig
): Promise<T> {
  try {
    const response = await apiClient.request<T>(config);
    return response.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Generic API request function that unwraps the response
 */
export async function apiRequestUnwrapped<T = any>(
  config: AxiosRequestConfig
): Promise<T> {
  try {
    const response = await apiClient.request<ApiResponse<T>>(config);
    return response.data.data;
  } catch (error) {
    throw error;
  }
}

/**
 * GET request
 */
export async function apiGet<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return apiRequest<T>({ ...config, method: 'GET', url });
}

/**
 * POST request
 */
export async function apiPost<T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> {
  return apiRequest<T>({ ...config, method: 'POST', url, data });
}

/**
 * PUT request
 */
export async function apiPut<T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> {
  return apiRequest<T>({ ...config, method: 'PUT', url, data });
}

/**
 * PATCH request
 */
export async function apiPatch<T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> {
  return apiRequest<T>({ ...config, method: 'PATCH', url, data });
}

/**
 * DELETE request
 */
export async function apiDelete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return apiRequest<T>({ ...config, method: 'DELETE', url });
}

/**
 * GET request (unwrapped)
 */
export async function apiGetUnwrapped<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return apiRequestUnwrapped<T>({ ...config, method: 'GET', url });
}

/**
 * POST request (unwrapped)
 */
export async function apiPostUnwrapped<T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> {
  return apiRequestUnwrapped<T>({ ...config, method: 'POST', url, data });
}

/**
 * PUT request (unwrapped)
 */
export async function apiPutUnwrapped<T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> {
  return apiRequestUnwrapped<T>({ ...config, method: 'PUT', url, data });
}

/**
 * PATCH request (unwrapped)
 */
export async function apiPatchUnwrapped<T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> {
  return apiRequestUnwrapped<T>({ ...config, method: 'PATCH', url, data });
}

/**
 * DELETE request (unwrapped)
 */
export async function apiDeleteUnwrapped<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return apiRequestUnwrapped<T>({ ...config, method: 'DELETE', url });
}

export default apiClient;
