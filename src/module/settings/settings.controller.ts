import { Request, Response } from 'express';
import { SettingsService } from './settings.service';

const settingsService = new SettingsService();

export class SettingsController {
  // Get user profile
  async getUserProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;
      const profile = await settingsService.getUserProfile(userId);
      res.json(profile);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update user profile
  async updateUserProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;
      const data = req.body;
      const profile = await settingsService.updateUserProfile(userId, data);
      res.json(profile);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Change password
  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        res.status(400).json({ error: 'Mot de passe actuel et nouveau mot de passe requis' });
        return;
      }

      const result = await settingsService.changePassword(userId, currentPassword, newPassword);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Get company settings
  async getCompanySettings(req: Request, res: Response): Promise<void> {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const settings = await settingsService.getCompanySettings(entrepriseId);
      res.json(settings);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update company settings
  async updateCompanySettings(req: Request, res: Response): Promise<void> {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const data = req.body;
      const settings = await settingsService.updateCompanySettings(entrepriseId, data);
      res.json(settings);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update PDF config
  async updatePDFConfig(req: Request, res: Response): Promise<void> {
    try {
      const entrepriseId = (req as any).user.entrepriseId;
      const data = req.body;
      const config = await settingsService.updatePDFConfig(entrepriseId, data);
      res.json(config);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Upload file
  async uploadFile(req: Request, res: Response): Promise<void> {
    try {
      const { type } = req.params;
      const entrepriseId = (req as any).user.entrepriseId;
      const file = (req as any).file;

      if (!file) {
        res.status(400).json({ error: 'Aucun fichier fourni' });
        return;
      }

      if (!['logo', 'signature', 'profile'].includes(type)) {
        res.status(400).json({ error: 'Type de fichier invalide' });
        return;
      }

      const filepath = await settingsService.uploadFile(file, type as 'logo' | 'signature' | 'profile', entrepriseId);
      res.json({ filepath });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}