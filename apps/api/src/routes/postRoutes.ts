import { Router } from 'express';
import * as postController from '../controllers/postController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Protected routes
router.get('/nearby', authMiddleware, postController.getNearbyPosts);
router.post('/', authMiddleware, postController.createPost);
router.get('/:id', authMiddleware, postController.getPostById);

export default router;
