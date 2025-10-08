import { Router } from 'express';
import { AuthController } from './auth.controller';
import { authMiddleware } from './auth.middleware';

const router = Router();

router.post('/', AuthController.login);
router.get('/me', authMiddleware, AuthController.me);

export default router;