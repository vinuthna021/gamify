const API_BASE = typeof window !== 'undefined' ? '/api' : 'http://localhost:4000/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data as T;
}

export const auth = {
  login: (email: string, password: string) =>
    api<{ user: Record<string, unknown>; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (body: { email: string; password: string; name: string; role?: string }) =>
    api<{ user: Record<string, unknown>; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  me: () => api<Record<string, unknown>>('/auth/me'),
};

export const games = {
  list: () => api<Array<Record<string, unknown>>>('/games'),
  get: (gameId: string) => api<Record<string, unknown>>(`/games/${gameId}`),
  submit: (body: Record<string, unknown>) =>
    api<Record<string, unknown>>('/games/submit', { method: 'POST', body: JSON.stringify(body) }),
};

export const intelligence = {
  recommend: () => api<{ recommended: Array<Record<string, unknown>>; weakSkills: string[]; strongSkills: string[] }>('/intelligence/recommend'),
  learningPath: (limit?: number) =>
    api<{ path: Array<Record<string, unknown>>; weakSkills: string[]; strongSkills: string[] }>(
      `/intelligence/learning-path${limit != null ? `?limit=${limit}` : ''}`
    ),
};

export const employability = {
  skillGap: () =>
    api<{ gap: Array<{ skill: string; currentScore: number; targetScore: number; status: string }>; needsWork: string[] }>(
      '/employability/skill-gap'
    ),
  careerScore: () =>
    api<{ score: number; level: string; breakdown: Record<string, number>; metSkills: number; totalSkills: number }>(
      '/employability/career-score'
    ),
  resumeSummary: () =>
    api<{ summary: string; skills: Array<{ name: string; level: string }>; highlights: string[] }>(
      '/employability/resume-summary'
    ),
  internshipMatch: () =>
    api<{ matches: Array<Record<string, unknown>> }>('/employability/internship-match'),
};

export const analytics = {
  student: (userId?: string) =>
    api<{
      user: Record<string, unknown>;
      totalSessions: number;
      byGame: Array<{ gameId: string; attempts: number; avgScore: number }>;
      bySkill: Array<{ tag: string; attempts: number; avgScore: number }>;
      scoreTrend: Array<{ date: string; score: number; maxScore: number }>;
    }>(userId ? `/analytics/student?userId=${userId}` : '/analytics/student'),
  leaderboard: () =>
    api<{ leaderboard: Array<{ rank: number; name: string; xp: number; level: number; streak: number }> }>(
      '/analytics/leaderboard'
    ),
  admin: () =>
    api<{
      totalUsers: number;
      totalSessions: number;
      byRole: Record<string, number>;
      skillHeatmap: Array<{ tag: string; count: number }>;
      gamePopularity: Array<{ gameId: string; count: number }>;
    }>('/analytics/admin'),
};
