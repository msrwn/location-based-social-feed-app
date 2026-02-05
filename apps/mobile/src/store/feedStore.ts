import { create } from 'zustand';
import { Post } from '@lsf/types';
import { feedService } from '../services/feedService';

interface FeedState {
  posts: Post[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  page: number;
  hasMore: boolean;

  fetchNearbyPosts: (lat: number, lng: number, refresh?: boolean) => Promise<void>;
  createPost: (content: string, lat: number, lng: number) => Promise<void>;
}

export const useFeedStore = create<FeedState>((set, get) => ({
  posts: [],
  isLoading: false,
  isRefreshing: false,
  error: null,
  page: 1,
  hasMore: true,

  fetchNearbyPosts: async (lat, lng, refresh = false) => {
    if (get().isLoading) return;

    if (refresh) {
      set({ isRefreshing: true, page: 1, hasMore: true });
    } else {
      set({ isLoading: true });
    }

    try {
      const currentPage = refresh ? 1 : get().page;
      const data = await feedService.getNearbyPosts({
        latitude: lat,
        longitude: lng,
        page: currentPage,
        limit: 20,
      });

      set((state) => ({
        posts: refresh ? data.posts : [...state.posts, ...data.posts],
        page: currentPage + 1,
        hasMore: data.posts.length === 20,
        error: null,
      }));
    } catch (e: any) {
      set({ error: e.message || 'Failed to fetch posts' });
    } finally {
      set({ isLoading: false, isRefreshing: false });
    }
  },

  createPost: async (content, lat, lng) => {
    const { user } = require('./authStore').useAuthStore.getState();
    if (!user) return;

    // Optimistic post
    const optimisticPost: Post = {
      id: `temp-${Date.now()}`,
      content,
      latitude: lat,
      longitude: lng,
      createdAt: new Date().toISOString(),
      author: {
        id: user.id,
        username: user.username,
      },
      distance: 0,
    };

    const previousPosts = get().posts;
    set((state) => ({
      posts: [optimisticPost, ...state.posts],
    }));

    try {
      const realPost = await feedService.createPost(content, lat, lng);
      // Replace optimistic post with real one
      set((state) => ({
        posts: state.posts.map((p) => (p.id === optimisticPost.id ? realPost : p)),
      }));
    } catch (e) {
      // Rollback on error
      set({ posts: previousPosts });
      throw e;
    }
  },
}));
