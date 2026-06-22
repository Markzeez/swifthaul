import AsyncStorage from "@react-native-async-storage/async-storage";

// Point this at your deployed SwiftHaul Next.js backend.
// For local dev with Expo Go on a physical device, use your machine's LAN IP
// instead of localhost, e.g. "http://192.168.1.50:3000/api".
export const API_BASE_URL = "https://your-swifthaul-backend.com/api";

const TOKEN_KEY = "swifthaul_token";
const USER_KEY = "swifthaul_user";

export interface ApiResult<T> { 
  success: boolean;
  data?: T;
  error?: string;
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResult<T>> {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) ?? {}),
  };

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
    const json = await res.json();
    return json as ApiResult<T>;
  } catch (e) {
    return { success: false, error: "Network error. Check your connection." };
  }
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: Record<string, unknown> }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    register: (data: Record<string, unknown>) =>
      request<{ token: string; user: Record<string, unknown> }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },
  orders: {
    list: (params?: Record<string, string>) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return request(`/orders${qs}`);
    },
    create: (data: Record<string, unknown>) =>
      request("/orders", { method: "POST", body: JSON.stringify(data) }),
    updateStatus: (id: string, status: string, riderId?: string) =>
      request(`/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, ...(riderId ? { riderId } : {}) }),
      }),
  },
  vendors: {
    list: (zone?: string) => request(`/vendors${zone ? `?zone=${zone}` : ""}`),
    me: () => request("/vendors/me"),
  },
  riders: {
    list: (zone?: string) => request(`/riders${zone ? `?zone=${zone}` : ""}`),
    me: () => request("/riders/me"),
    updateAvailability: (isAvailable: boolean) =>
      request("/riders/me", {
        method: "PATCH",
        body: JSON.stringify({ isAvailable }),
      }),
  },
  customers: {
    list: () => request("/customers"),
  },
  admin: {
    stats: () => request("/admin/stats"),
    approve: (userId: string) => request(`/admin/approve/${userId}`, { method: "PATCH" }),
  },
};

export async function saveAuth(token: string, user: Record<string, unknown>) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getStoredUser(): Promise<Record<string, unknown> | null> {
  const s = await AsyncStorage.getItem(USER_KEY);
  return s ? JSON.parse(s) : null;
}

export async function logout() {
  await AsyncStorage.removeItem(TOKEN_KEY);
  await AsyncStorage.removeItem(USER_KEY);
}
