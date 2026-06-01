import { ChildProfile, ParentAccount, Prophet, ProphetStory } from '../types';

const configuredApiBaseUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://127.0.0.1:8001/api/v1';
const API_BASE_URLS = Array.from(
  new Set([
    configuredApiBaseUrl,
    configuredApiBaseUrl.replace(':8000/', ':8001/'),
    'http://192.168.1.6:8001/api/v1',
    'http://10.0.2.2:8001/api/v1',
    'http://127.0.0.1:8001/api/v1'
  ])
);
const API_ORIGIN = API_BASE_URLS[0].replace(/\/api\/v\d+\/?$/, '');

export function assetUrl(url?: string | null) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`;
}

async function request<T>(path: string, init?: RequestInit & { token?: string | null }): Promise<T> {
  let lastNetworkError: unknown = null;

  for (const baseUrl of API_BASE_URLS) {
    try {
      const response = await fetch(`${baseUrl}${path}`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(init?.token ? { Authorization: `Bearer ${init.token}` } : {}),
          ...(init?.headers ?? {})
        },
        ...init
      });

      if (!response.ok) {
        throw new Error(await formatApiError(response));
      }

      return response.json() as Promise<T>;
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('API ')) throw error;
      lastNetworkError = error;
    }
  }

  throw new Error(
    `Backend indisponible. Vérifie que Laravel tourne sur http://192.168.1.6:8001. ${
      lastNetworkError instanceof Error ? lastNetworkError.message : ''
    }`
  );
}

async function formatApiError(response: Response) {
  const body = await response.text();
  try {
    const parsed = JSON.parse(body) as { message?: string; errors?: Record<string, string[]> };
    const fieldErrors = parsed.errors ? Object.values(parsed.errors).flat().join(' ') : '';
    return `API ${response.status}: ${fieldErrors || parsed.message || body}`;
  } catch {
    return `API ${response.status}: ${body}`;
  }
}

export const api = {
  health: () => request<{ status: string }>('/health'),
  catalog: () => request<{ prophets: Prophet[] }>('/catalog'),
  story: (prophetId: string | number) => request<ProphetStory>(`/prophets/${prophetId}/story`),
  registerParent: (payload: { name: string; email: string; password: string }) =>
    request<{ parent: ParentAccount; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  loginParent: (payload: { email: string; password: string }) =>
    request<{ parent: ParentAccount; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  me: (token?: string | null) => request<{ parent: ParentAccount | null; profiles: ChildProfile[] }>('/auth/me', { token }),
  duas: () => request<{ duas: Array<{ id: number; title: string; arabic: string; transliteration: string; translation?: string; symbol: string; symbol_url?: string | null }> }>('/duas'),
  sleep: () => request<{ surahs: Array<{ title: string; number: number }>; reciters: string[]; timers: number[]; ambiences: unknown[] }>('/sleep'),
  parentDashboard: (profileId: number, token?: string | null) =>
    request<{
      profile: ChildProfile;
      stats: { stories_read: number; quiz_success: number; stars: number; weekly_minutes: number[] };
      recent_badges: Array<{ title: string; symbol: string }>;
      settings: {
        screen_limit_minutes: number;
        story_reminder: string;
        preferred_reciter: string;
        notification_preferences?: Record<string, boolean>;
        allowed_time_windows?: Array<{ from: string; to: string }>;
      };
    }>(`/profiles/${profileId}/parent-dashboard`, { token }),
  profiles: (token?: string | null) => request<{ profiles: ChildProfile[] }>('/profiles', { token }),
  createProfile: (profile: Pick<ChildProfile, 'name' | 'avatar'> & { story_time?: string }, token?: string | null) =>
    request<ChildProfile>('/profiles', {
      method: 'POST',
      body: JSON.stringify(profile),
      token
    }),
  updateProfile: (profileId: number, profile: Partial<Pick<ChildProfile, 'name' | 'avatar'>> & { story_time?: string }, token?: string | null) =>
    request<ChildProfile>(`/profiles/${profileId}`, {
      method: 'PATCH',
      body: JSON.stringify(profile),
      token
    }),
  deleteProfile: (profileId: number, token?: string | null) =>
    request<void>(`/profiles/${profileId}`, {
      method: 'DELETE',
      token
    }),
  completeStory: (profileId: number, prophetId: number, token?: string | null) =>
    request<{ progress: unknown; profile: ChildProfile }>(`/profiles/${profileId}/progress/story`, {
      method: 'POST',
      body: JSON.stringify({ prophet_id: prophetId }),
      token
    }),
  completeQuiz: (profileId: number, prophetId: number, quizScore: number, token?: string | null) =>
    request<{ progress: unknown; profile: ChildProfile }>(`/profiles/${profileId}/progress/quiz`, {
      method: 'POST',
      body: JSON.stringify({ prophet_id: prophetId, quiz_score: quizScore }),
      token
    }),
  subscribe: (plan: 'annual' | 'lifetime' | 'monthly') =>
    request<{ status: string; trial_ends_at?: string }>('/subscriptions', {
      method: 'POST',
      body: JSON.stringify({ provider: 'store', plan })
    }),
  saveParentSettings: (settings: {
    pin?: string;
    daily_screen_limit_minutes?: number;
    preferred_reciter?: string;
    notification_preferences?: Record<string, boolean>;
    allowed_time_windows?: Array<{ from: string; to: string }>;
  }, token?: string | null) =>
    request('/parent-settings', {
      method: 'POST',
      body: JSON.stringify(settings),
      token
    })
};
