import apiClient from './client';
import type { ApiResponse, ApiPromise } from './client';

export interface DashboardStats {
  emotion_data: Array<{ name: string; value: number; color: string }>;
  summary: {
    total_orders: number;
    completed_orders: number;
    pending_orders: number;
    customer_satisfaction: number;
  };
  health_score: number;
  health_trend: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  status: string;
  avatar: string;
  color: string;
  phone: string;
  orders: number;
  rating: number;
  trajectory: Array<{
    x: number;
    y: number;
    time: string;
    label: string;
  }>;
  currentPos: { x: number; y: number };
  location?: { x: number; y: number };
  distance: string;
}

export interface WorkOrder {
  id: number;
  employeeName: string;
  type: string;
  title: string;
  content: string;
  full_dialogue?: string;
  sentiment: string;
  score: number;
  keywords: string[];
  audio: string;
  priority?: 'high' | 'medium' | 'low';
  time?: string;
  sop_analysis?: {
    standard_greeting: boolean;
    safety_reminder: boolean;
    service_confirmation: boolean;
    compliance_score: number;
  };
  location_verification?: {
    status: string;
    distance_error: string;
    stay_duration: string;
  };
}

export const propertyService = {
  // 获取统计数据
  getStats: () => {
    return apiClient.get('/dashboard/stats') as ApiPromise<DashboardStats>;
  },

  // 获取员工列表
  getEmployees: () => {
    return apiClient.get('/employees') as ApiPromise<Employee[]>;
  },

  // 获取工单列表
  getWorkOrders: () => {
    return apiClient.get('/work_orders') as ApiPromise<WorkOrder[]>;
  },

  // 处理音频文件
  processAudio: (audioFile: File) => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    return apiClient.post('/process_audio', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }) as ApiPromise<any>;
  },

  // 健康检查
  checkHealth: () => {
    return apiClient.get('/health') as ApiPromise<string>;
  },

  // 获取情感统计
  getEmotionStats: () => {
    return apiClient.get('/stats/emotions') as ApiPromise<{ name: string; value: number; color: string }[]>;
  },

  // AI 生成
  generateAIContent: (prompt: string, systemInstruction: string) => {
    return apiClient.post('/ai/generate', {
      prompt,
      system_instruction: systemInstruction
    }) as ApiPromise<{ result: string }>;
  },

  /**
   * 上传语音并转写
   */
  async uploadVoice(file: File): Promise<ApiResponse<{
    filename: string;
    url: string;
    transcript: string;
    analysis: {
      sentiment: string;
      score: number;
      keywords: string[];
      summary: string;
      analysis: string;
    };
  }>> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/upload/voice', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000, // 增加超时时间到 60 秒，因为 AI 分析较慢
    });
  }
};
