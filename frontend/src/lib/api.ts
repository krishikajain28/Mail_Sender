const API_URL = "http://localhost:5000/api";

const TOKEN_KEY = "outreachpilot_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) =>
  localStorage.setItem(TOKEN_KEY, token);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

const authHeaders = (): HeadersInit => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export interface AuthStatus {
  authenticated: boolean;
  email?: string;
}

export interface SendResponse {
  success: boolean;
  message: string;
  batchId?: string | null;
  totalEmails?: number;
  emails?: string[];
  skippedEmails?: string[];
}

export interface BatchStatus {
  batchId: string;
  total: number;
  pending: number;
  sent: number;
  failed: number;
  emails: {
    recipient: string;
    status: "pending" | "sent" | "failed";
    error?: string;
    sentAt?: string;
  }[];
}

export const api = {
  async checkAuthStatus(): Promise<AuthStatus> {
    const token = getToken();
    if (!token) return { authenticated: false };

    const res = await fetch(`${API_URL}/auth/status`, {
      headers: authHeaders(),
    });
    if (res.status === 401) {
      removeToken();
      return { authenticated: false };
    }
    const data = await res.json();
    if (data.success) {
      return {
        authenticated: data.authenticated,
        email: data.email,
      };
    }
    return { authenticated: false };
  },

  async getAuthUrl(): Promise<string | null> {
    const res = await fetch(`${API_URL}/auth/google`);
    const data = await res.json();
    if (data.success && data.authUrl) {
      return data.authUrl;
    }
    return null;
  },

  async disconnect(): Promise<boolean> {
    const res = await fetch(`${API_URL}/auth/disconnect`, {
      method: "POST",
      headers: authHeaders(),
    });
    const data = await res.json();
    if (data.success) removeToken();
    return data.success;
  },

  async sendEmails(
    emails: string,
    subject: string,
    body: string,
    attachment?: File | null,
    sentBy?: string,
    checkSupabase?: boolean,
  ): Promise<SendResponse> {
    const formData = new FormData();
    formData.append("emails", emails);
    formData.append("subject", subject);
    formData.append("body", body);
    if (attachment) {
      formData.append("attachment", attachment);
    }
    if (sentBy) {
      formData.append("sent_by", sentBy);
    }
    formData.append("check_supabase", checkSupabase ? "true" : "false");

    const res = await fetch(`${API_URL}/emails/send`, {
      method: "POST",
      headers: authHeaders(),
      body: formData,
    });
    return res.json();
  },

  async getBatchStatus(batchId: string): Promise<BatchStatus | null> {
    const res = await fetch(`${API_URL}/emails/batch/${batchId}`, {
      headers: authHeaders(),
    });
    const data = await res.json();
    if (data.success) {
      return data.data;
    }
    return null;
  },

  async addEmailToDb(
    email: string,
    subject?: string,
    sentBy?: string,
  ): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_URL}/emails/add-to-db`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify({
        email,
        subject: subject || undefined,
        sent_by: sentBy || undefined,
      }),
    });
    return res.json();
  },
};

export const parseEmails = (input: string): string[] => {
  return input
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter((email) => {
      if (!email) return false;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    })
    .filter((email, index, self) => self.indexOf(email) === index);
};
