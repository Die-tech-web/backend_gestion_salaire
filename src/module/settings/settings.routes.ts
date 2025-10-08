import { Router } from 'express';
import { SettingsController } from './settings.controller';
import { authMiddleware } from '../auth/auth.middleware';
import multer from 'multer';

const router = Router();
const settingsController = new SettingsController();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (_req, file, cb) => {
    // Allow images only
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Seuls les fichiers image sont autorisés'));
    }
  }
});

// User profile routes
router.get('/profile', authMiddleware, settingsController.getUserProfile);
router.put('/profile', authMiddleware, settingsController.updateUserProfile);
router.put('/password', authMiddleware, settingsController.changePassword);

// Company settings routes
router.get('/company', authMiddleware, settingsController.getCompanySettings);
router.put('/company', authMiddleware, settingsController.updateCompanySettings);

// PDF config routes
router.put('/pdf-config', authMiddleware, settingsController.updatePDFConfig);

// File upload routes
router.post('/upload/:type', authMiddleware, upload.single('file'), settingsController.uploadFile);

export default router;