import { useAuthStore } from "@/lib/store/useAuthStore";
import { useResearchStore } from "@/lib/store/useResearchStore";
import { AuthUser } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface AuthResponse {
  token: string;
  user: AuthUser;
}

async function parseErrorDetail(res: Response): Promise<string> {
  try {
    const data = await res.json();
    return data.detail ?? "Something went wrong";
  } catch {
    return "Something went wrong";
  }
}

// Switching accounts on the same browser must not leak the previous
// account's cached runs — reset local state, adopt the new session, then
// pull that user's own runs fresh from the backend before anything renders.
async function establishSession(token: string, user: AuthUser): Promise<void> {
  useResearchStore.getState().resetAll();
  useAuthStore.getState().setSession(token, user);

  const res = await fetch(`${API_URL}/api/research`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.ok) {
    const runs = await res.json();
    useResearchStore.getState().hydrateRuns(runs);
  }
}

export const authClient = {
  async register(name: string, email: string, password: string): Promise<void> {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.ok) throw new Error(await parseErrorDetail(res));
    const data: AuthResponse = await res.json();
    await establishSession(data.token, data.user);
  },

  async login(email: string, password: string): Promise<void> {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error(await parseErrorDetail(res));
    const data: AuthResponse = await res.json();
    await establishSession(data.token, data.user);
  },

  logout(): void {
    useResearchStore.getState().resetAll();
    useAuthStore.getState().logout();
  },
};
