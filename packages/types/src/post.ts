export interface Post {
  id: string;
  content: string;
  latitude: number;
  longitude: number;
  createdAt: string;
  author: {
    id: string;
    username: string;
  };
  distance?: number; // Optional distance from requester in km
}

export interface CreatePostRequest {
  content: string;
  latitude: number;
  longitude: number;
}

export interface PostListResponse {
  posts: Post[];
  nextCursor?: string;
}
