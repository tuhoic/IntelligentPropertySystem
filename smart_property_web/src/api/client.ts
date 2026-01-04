import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// 定义通用的响应结构
export interface ApiResponse<T = any> {
  status: 'success' | 'error';
  code: number;
  message: string;
  data: T;
  errors?: any;
}

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 在这里可以添加 token 等统一逻辑
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    // 统一处理成功响应
    return response.data as any;
  },
  (error) => {
    // 统一处理错误响应
    const message = error.response?.data?.message || '网络错误，请稍后再试';
    
    // 可以集成全局错误提示组件，这里先用 console.error
    console.error('API Error:', message);
    
    if (error.response?.status === 401) {
      // 处理未授权逻辑
      localStorage.removeItem('auth_token');
      // window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// 辅助类型，用于处理 Axios 响应展开
export type ApiPromise<T> = Promise<ApiResponse<T>>;

export default apiClient;
