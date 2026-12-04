import { describe, it, expect, beforeEach, vi } from 'vitest';
import { authAPI, demoAPI } from '../../services/api';

vi.mock('../../services/api', () => ({
  authAPI: { login: vi.fn(), register: vi.fn(), getProfile: vi.fn() },
  demoAPI: { startSession: vi.fn() },
}));

vi.mock('zustand/middleware', () => ({
  persist: (config) => (set, get, api) => config(set, get, api),
}));

import { useAuthStore } from '../authStore';

const networkError = Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' });

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,
    });
    vi.clearAllMocks();
  });

  it('starts signed out', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('signs in with the API response', async () => {
    authAPI.login.mockResolvedValue({ data: { user: { _id: '1', name: 'Dana' }, token: 'jwt' } });
    const result = await useAuthStore.getState().login('dana@example.com', 'password123');
    expect(result.success).toBe(true);
    expect(useAuthStore.getState()).toMatchObject({ token: 'jwt', isAuthenticated: true });
  });

  it('shows the API error message on wrong credentials', async () => {
    authAPI.login.mockRejectedValue({
      response: { status: 401, data: { message: 'Invalid credentials' } },
    });
    const result = await useAuthStore.getState().login('dana@example.com', 'nope');
    expect(result).toEqual({ success: false, error: 'Invalid credentials' });
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('never signs anyone in when the server is unreachable', async () => {
    // Regression: the old store created a fake session for ANY e-mail/password on network errors.
    authAPI.login.mockRejectedValue(networkError);
    const result = await useAuthStore.getState().login('anyone@example.com', 'whatever123');
    expect(result.success).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().token).toBeNull();
  });

  it('starts an API demo session when the backend runs in demo mode', async () => {
    demoAPI.startSession.mockResolvedValue({
      data: { token: 'demo-jwt', user: { _id: 'd1', name: 'Demo Explorer', isDemo: true } },
    });
    const result = await useAuthStore.getState().startDemo('user');
    expect(result).toEqual({ success: true, offline: false });
    expect(useAuthStore.getState().user.isDemo).toBe(true);
    expect(useAuthStore.getState().token).toBe('demo-jwt');
  });

  it('falls back to a labelled offline demo session', async () => {
    demoAPI.startSession.mockRejectedValue(networkError);
    const result = await useAuthStore.getState().startDemo('business');
    const { user, token } = useAuthStore.getState();
    expect(result).toEqual({ success: true, offline: true });
    expect(token.startsWith('offline-')).toBe(true);
    expect(user).toMatchObject({ isDemo: true, offline: true, isBusiness: true, isAdmin: false });
  });

  it('keeps a session through a cold start but drops it when the API rejects the token', async () => {
    useAuthStore.setState({ token: 'jwt', isAuthenticated: true, user: { _id: '1' } });
    authAPI.getProfile.mockRejectedValueOnce(networkError);
    await useAuthStore.getState().checkAuth();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);

    authAPI.getProfile.mockRejectedValueOnce({ response: { status: 401 } });
    await useAuthStore.getState().checkAuth();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('logs out', () => {
    useAuthStore.setState({ user: { _id: '1' }, token: 'jwt', isAuthenticated: true });
    useAuthStore.getState().logout();
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  });
});
