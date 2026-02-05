import { z } from 'zod';

export const createPostSchema = z.object({
  content: z.string().min(1).max(500),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
