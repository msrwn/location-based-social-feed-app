import { useFeedStore } from '../feedStore';
import { feedService } from '../../services/feedService';

jest.mock('../../services/feedService', () => ({
  feedService: {
    getNearbyPosts: jest.fn(),
    createPost: jest.fn(),
  },
}));

jest.mock('../authStore', () => ({
  useAuthStore: {
    getState: () => ({
      user: { id: 'u1', username: 'testuser' },
    }),
  },
}));

describe('feedStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with empty posts', () => {
    const state = useFeedStore.getState();
    expect(state.posts).toEqual([]);
    expect(state.isLoading).toBe(false);
  });

  it('should fetch nearby posts and update state', async () => {
    const mockPosts = [{ id: '1', content: 'Test post', distance: 1.2, author: { username: 'user1' } }];
    (feedService.getNearbyPosts as jest.Mock).mockResolvedValue({
      posts: mockPosts,
      total: 1,
    });

    const { fetchNearbyPosts } = useFeedStore.getState();
    await fetchNearbyPosts(40.7, -73.9);

    const state = useFeedStore.getState();
    expect(state.posts).toEqual(mockPosts);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should handle errors during fetch', async () => {
    (feedService.getNearbyPosts as jest.Mock).mockRejectedValue(new Error('Network error'));

    const { fetchNearbyPosts } = useFeedStore.getState();
    await fetchNearbyPosts(40.7, -73.9);

    const state = useFeedStore.getState();
    expect(state.error).toBe('Network error');
    expect(state.isLoading).toBe(false);
  });

  it('should refresh posts correctly', async () => {
    const existingPosts = [{ id: 'old', content: 'Old post' }];
    useFeedStore.setState({ posts: existingPosts as any, page: 2 });

    const newPosts = [{ id: 'new', content: 'New post' }];
    (feedService.getNearbyPosts as jest.Mock).mockResolvedValue({
      posts: newPosts,
      total: 1,
    });

    const { fetchNearbyPosts } = useFeedStore.getState();
    await fetchNearbyPosts(40.7, -73.9, true);

    const state = useFeedStore.getState();
    expect(state.posts).toEqual(newPosts);
    expect(state.page).toBe(2); // Next page is 2 after refreshing page 1
  });

  it('should create a post optimistically and then replace with real data', async () => {
    const realPost = { id: 'p-real', content: 'New post', author: { id: 'u1', username: 'testuser' } };
    (feedService.createPost as jest.Mock).mockResolvedValue(realPost);

    const { createPost } = useFeedStore.getState();
    const promise = createPost('New post', 40, -70);

    // Check optimistic state
    let state = useFeedStore.getState();
    expect(state.posts[0]).toEqual(
      expect.objectContaining({
        content: 'New post',
        id: expect.stringContaining('temp-'),
      }),
    );

    await promise;

    // Check real state
    state = useFeedStore.getState();
    expect(state.posts[0]).toEqual(realPost);
  });
});
