const BASE_URL = "http://127.0.0.1:8000/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, init);
  if (!response.ok) {
    throw new Error(`API request failed (${response.status}): ${await response.text()}`);
  }
  return response.json() as Promise<T>;
}

export const POLLING_INTERVALS = {
  TASK: 1500,
  PRIVACY_STATS: 2000,
  HEALTH: 5000
};

export interface TaskCreate {
  instruction: string;
  start_url?: string;
}

export interface TaskStatus {
  id: string;
  instruction: string;
  status: "idle" | "running" | "awaiting_confirmation" | "completed" | "failed" | "cancelled" | "blocked";
  current_url: string;
  current_page: string;
  current_action: string;
  step: number;
  message: string;
  pending_confirmation?: any;
  last_model_context?: any;
  last_action?: any;
  last_guard?: any;
}

export interface PrivacyStats {
  pii_detected_locally: number;
  pii_tokenized: number;
  raw_pii_sent_to_ai: number;
  sanitized_context_sent: boolean;
  blocked_actions: number;
}

export interface HealthResponse {
  status: string;
  llm_provider: string;
  llm_available: boolean;
  ocr_enabled: boolean;
  ocr_loaded: boolean;
  browser_ready: boolean;
  privacy_gateway: string;
}

export const api = {
  createTask: async (task: TaskCreate): Promise<TaskStatus> => {
    return request<TaskStatus>("/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });
  },

  getTask: async (taskId: string): Promise<TaskStatus> => {
    return request<TaskStatus>(`/tasks/${encodeURIComponent(taskId)}`);
  },

  approveAction: async (taskId: string, allow: boolean): Promise<{status: string}> => {
    return request<{status: string}>(`/tasks/${encodeURIComponent(taskId)}/approve?allow=${allow}`, {
      method: "POST",
    });
  },

  getPrivacyStats: async (): Promise<PrivacyStats> => {
    return request<PrivacyStats>("/privacy/statistics");
  },

  getHealth: async (): Promise<HealthResponse> => {
    return request<HealthResponse>("/system/health");
  }
};
