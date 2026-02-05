import { useAuthStore } from '../authStore';
import { storage } from '../../services/storageService';
import apiClient from '../../services/apiClient';

jest.mock('../../services/storageService', () => ({
  storage: {
    clearTokens: jest.fn(),
    getAccessToken: jest.fn(),
  },
}));

jest.mock('../../services/apiClient', () => ({
  get: jest.fn(),
  defaults: {
    headers: {
      common: {},
    },
  },
}));

describe('authStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset store state manually if needed, but Zustand stores persist in tests
    // unless we use a fresh instance. For simple unit tests, we'll just check state changes.
  });

  it('should initialize with default values', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isLoading).toBe(true);
  });

  it('should logout correctly', async () => {
    const { logout } = useAuthStore.getState();
    await logout();

    expect(storage.clearTokens).toHaveBeenCalled();
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should restore session correctly when token exists', async () => {
    const mockUser = { id: '1', email: 'test@test.com', username: 'test' };
    (storage.getAccessToken as jest.Mock).mockResolvedValue('valid-token');
    (apiClient.get as jest.Mock).mockResolvedValue({ data: mockUser });

    const { restoreSession } = useAuthStore.getState();
    await restoreSession();

    expect(apiClient.get).toHaveBeenCalledWith('/auth/me');
    const state = useAuthStore.getState();
    expect(state.user).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
    expect(state.isLoading).toBe(false);
  });
});
