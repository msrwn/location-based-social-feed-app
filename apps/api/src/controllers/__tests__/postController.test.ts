import { Request, Response } from 'express';
import * as postController from '../postController';
import prisma from '../../lib/prisma';

jest.mock('../../lib/prisma', () => ({
  post: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
  },
}));

describe('PostController', () => {
  let mockRequest: any;
  let mockResponse: any;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe('getNearbyPosts', () => {
    it('should return 400 if lat/lng missing', async () => {
      mockRequest.query = {};
      await postController.getNearbyPosts(mockRequest as Request, mockResponse as Response);
      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should return posts within radius', async () => {
      mockRequest.query = {
        latitude: '40.785091',
        longitude: '-73.968285',
        radius: '10',
      };

      const mockPosts = [
        {
          id: '1',
          content: 'Near post',
          latitude: 40.785,
          longitude: -73.968,
          author: { id: 'u1', username: 'user1' },
        },
        {
          id: '2',
          content: 'Far post',
          latitude: 50.0,
          longitude: -80.0,
          author: { id: 'u2', username: 'user2' },
        },
      ];

      (prisma.post.findMany as jest.Mock).mockResolvedValue(mockPosts);

      await postController.getNearbyPosts(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining({
        total: 1, // Only one is near
        posts: expect.arrayContaining([
          expect.objectContaining({ id: '1' }),
        ]),
      }));
    });
  });

  describe('getPostById', () => {
    it('should return 404 if post not found', async () => {
      mockRequest.params = { id: '999' };
      (prisma.post.findUnique as jest.Mock).mockResolvedValue(null);

      await postController.getPostById(mockRequest as Request, mockResponse as Response);
      expect(mockResponse.status).toHaveBeenCalledWith(404);
    });
  });

  describe('createPost', () => {
    it('should create a post and return 21', async () => {
      mockRequest.user = { id: 'u1' };
      mockRequest.body = {
        content: 'New post',
        latitude: 40.0,
        longitude: -70.0,
      };

      (prisma.post.create as jest.Mock).mockResolvedValue({
        id: 'p1',
        content: 'New post',
        latitude: 40.0,
        longitude: -70.0,
        author: { id: 'u1', username: 'user1' },
      });

      await postController.createPost(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining({ id: 'p1' }));
    });

    it('should return 400 for invalid data', async () => {
      mockRequest.user = { id: 'u1' };
      mockRequest.body = {
        content: '', // Invalid empty content
        latitude: 91, // Invalid latitude
      };

      await postController.createPost(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });
  });
});
