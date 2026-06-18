const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

function token() { return typeof window !== "undefined" ? localStorage.getItem("dm_token") : null; }

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const tk = token();
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        ...(tk ? { Authorization: `Bearer ${tk}` } : {}),
        ...opts.headers,
      },
    });
  } catch {
    throw new Error("تعذّر الاتصال بالخادم — تأكد أن الـ API يعمل على http://localhost:8000");
  }
  if (!res.ok) {
    const e = await res.json().catch(() => ({ detail: res.statusText }));
    const detail = e.detail;
    const msg = typeof detail === "string" ? detail : Array.isArray(detail) ? detail[0]?.msg : "API error";
    throw new Error(msg || "API error");
  }
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────
export interface User {
  id: number; email: string; full_name?: string;
  role: string; plan: string; german_level: string;
  total_sessions: number; total_messages: number; streak_days: number;
}
export interface AuthRes { user: User; tokens: { access_token: string; refresh_token: string } }

export const api = {
  auth: {
    register: (email: string, password: string, full_name?: string) =>
      req<AuthRes>("/auth/register", { method: "POST", body: JSON.stringify({ email, password, full_name }) }),
    login: (email: string, password: string) =>
      req<AuthRes>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  },

  // ── Users ────────────────────────────────────────────────────
  users: {
    me: () => req<User>("/users/me"),
    progress: () => req<any>("/users/me/progress"),
    update: (data: Partial<User>) => req<User>("/users/me", { method: "PATCH", body: JSON.stringify(data) }),
  },

  // ── Scenarios ────────────────────────────────────────────────
  scenarios: {
    list: () => req<any[]>("/scenarios"),
    get: (slug: string) => req<any>(`/scenarios/${slug}`),
  },

  // ── Sessions ─────────────────────────────────────────────────
  sessions: {
    start: (scenario_slug: string) =>
      req<any>("/sessions/start", { method: "POST", body: JSON.stringify({ scenario_slug }) }),
    end: (session_id: number) =>
      req<any>("/sessions/end", { method: "POST", body: JSON.stringify({ session_id }) }),
    active: () => req<any>("/sessions/active"),
  },

  // ── Chat ─────────────────────────────────────────────────────
  chat: {
    history: (session_id: number) => req<any[]>(`/chat/${session_id}/history`),
    send: (session_id: number, message: string) =>
      req<any>("/chat/send", { method: "POST", body: JSON.stringify({ session_id, message, stream: false }) }),
    stream: (session_id: number, message: string): Promise<Response> =>
      fetch(`${BASE}/chat/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token() ? { Authorization: `Bearer ${token()}` } : {}) },
        body: JSON.stringify({ session_id, message, stream: true }),
      }),
  },

  // ── Audio ─────────────────────────────────────────────────────
  audio: {
    transcribe: async (blob: Blob) => {
      const form = new FormData();
      form.append("audio", blob, "audio.webm");
      const tk = token();
      const res = await fetch(`${BASE}/stt/transcribe`, {
        method: "POST",
        headers: tk ? { Authorization: `Bearer ${tk}` } : {},
        body: form,
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({ detail: res.statusText }));
        throw new Error(e.detail || "STT error");
      }
      return res.json() as Promise<{ text: string }>;
    },
    synthesize: (text: string) =>
      req<any>("/tts/synthesize", { method: "POST", body: JSON.stringify({ text }) }),
  },

  // ── Content ──────────────────────────────────────────────────
  content: {
    list: (params?: { type?: string; level?: string }) => {
      const q = new URLSearchParams(params as any).toString();
      return req<any[]>(`/content${q ? `?${q}` : ""}`);
    },
    get: (id: number) => req<any>(`/content/${id}`),
    complete: (id: number, score?: number) =>
      req<any>(`/content/${id}/complete`, { method: "POST", body: JSON.stringify({ score }) }),
  },

  // ── Pathways ─────────────────────────────────────────────────
  pathways: {
    list: (level?: string) => req<any[]>(`/pathways${level ? `?level=${level}` : ""}`),
    get: (slug: string) => req<any>(`/pathways/${slug}`),
  },

  // ── Admin ────────────────────────────────────────────────────
  admin: {
    stats: () => req<any>("/admin/stats"),
    users: (page = 1) => req<any>(`/admin/users?page=${page}`),

    content: {
      list: (params?: { type?: string; level?: string }) => {
        const q = new URLSearchParams(params as any).toString();
        return req<any[]>(`/content/admin/all${q ? `?${q}` : ""}`);
      },
      create: (data: any) => req<any>("/content", { method: "POST", body: JSON.stringify(data) }),
      update: (id: number, data: any) => req<any>(`/content/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
      delete: (id: number) => req<any>(`/content/${id}`, { method: "DELETE" }),
    },

    scenarios: {
      list: () => req<any[]>("/scenarios/admin/all"),
      create: (data: any) => req<any>("/scenarios/admin", { method: "POST", body: JSON.stringify(data) }),
      update: (id: number, data: any) => req<any>(`/scenarios/admin/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
      delete: (id: number) => req<any>(`/scenarios/admin/${id}`, { method: "DELETE" }),
    },

    pathways: {
      list: () => req<any[]>("/pathways"),
      create: (data: any) => req<any>("/pathways", { method: "POST", body: JSON.stringify(data) }),
      update: (id: number, data: any) => req<any>(`/pathways/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
      delete: (id: number) => req<any>(`/pathways/${id}`, { method: "DELETE" }),
      addStep: (pathwayId: number, data: any) =>
        req<any>(`/pathways/${pathwayId}/steps`, { method: "POST", body: JSON.stringify(data) }),
      deleteStep: (stepId: number) => req<any>(`/pathways/steps/${stepId}`, { method: "DELETE" }),
    },

    prompts: {
      list: (params?: { scenario_slug?: string; level?: string }) => {
        const q = new URLSearchParams(params as any).toString();
        return req<any[]>(`/prompts${q ? `?${q}` : ""}`);
      },
      create: (data: any) => req<any>("/prompts", { method: "POST", body: JSON.stringify(data) }),
      update: (id: number, data: any) => req<any>(`/prompts/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
      delete: (id: number) => req<any>(`/prompts/${id}`, { method: "DELETE" }),
    },
  },
};
