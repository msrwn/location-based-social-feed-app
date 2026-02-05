import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { calculateDistance } from '../utils/geo';
import { ErrorCode } from '@lsf/types';
import { createPostSchema } from '../schemas/post';

export const getNearbyPosts = async (req: Request, res: Response) => {
  try {
    const { latitude, longitude, radius = 10, page = 1, limit = 20 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        code: ErrorCode.BAD_REQUEST,
        message: 'Latitude and longitude are required',
      });
    }

    const lat = parseFloat(latitude as string);
    const lng = parseFloat(longitude as string);
    const rad = parseFloat(radius as string);
    const p = parseInt(page as string);
    const l = parseInt(limit as string);

    // Simple implementation: Fetch all and filter/sort
    // In a real app with many posts, we would use PostGIS or a bounding box query
    const allPosts = await prisma.post.findMany({
      include: {
        author: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    const postsWithDistance = allPosts
      .map((post) => ({
        ...post,
        distance: calculateDistance(lat, lng, post.latitude, post.longitude),
      }))
      .filter((post) => post.distance <= rad)
      .sort((a, b) => a.distance - b.distance);

    // Manual pagination
    const startIndex = (p - 1) * l;
    const paginatedPosts = postsWithDistance.slice(startIndex, startIndex + l);

    return res.json({
      posts: paginatedPosts,
      total: postsWithDistance.length,
      page: p,
      limit: l,
    });
  } catch (error) {
    console.error('Error fetching nearby posts:', error);
    return res.status(500).json({
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: 'Failed to fetch posts',
    });
  }
};

export const getPostById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    if (!post) {
      return res.status(404).json({
        code: ErrorCode.NOT_FOUND,
        message: 'Post not found',
      });
    }

    return res.json(post);
  } catch (error) {
    return res.status(500).json({
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: 'Failed to fetch post',
    });
  }
};

export const createPost = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({
        code: ErrorCode.UNAUTHORIZED,
        message: 'Authentication required',
      });
    }

    const validatedData = createPostSchema.parse(req.body);

    const post = await prisma.post.create({
      data: {
        content: validatedData.content,
        latitude: validatedData.latitude,
        longitude: validatedData.longitude,
        authorId: user.id,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    return res.status(201).json(post);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        code: ErrorCode.VALIDATION_ERROR,
        message: 'Invalid input data',
        errors: error.errors,
      });
    }
    console.error('Error creating post:', error);
    return res.status(500).json({
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: 'Failed to create post',
    });
  }
};
