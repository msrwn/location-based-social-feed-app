import apiClient from './apiClient';

export interface GetNearbyPostsParams {
  latitude: number;
  longitude: number;
  radius?: number;
  page?: number;
  limit?: number;
}

export const feedService = {
  async getNearbyPosts(params: GetNearbyPostsParams) {
    const response = await apiClient.get('/posts/nearby', { params });
    return response.data;
  },

  async getPostById(id: string) {
    const response = await apiClient.get(`/posts/${id}`);
    return response.data;
  },

  async createPost(content: string, latitude: number, longitude: number) {
    const response = await apiClient.post('/posts', { content, latitude, longitude });
    return response.data;
  },
};
