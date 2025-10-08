import { globalPrisma, entreprisePrisma } from './settings.model';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';

export class SettingsService {
  // Get user profile
  async getUserProfile(userId: number) {
    const user = await globalPrisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        telephone: true,
        profilePhoto: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    return user;
  }

  // Update user profile
  async updateUserProfile(userId: number, data: {
    nom?: string;
    prenom?: string;
    email?: string;
    telephone?: string;
    profilePhoto?: string;
  }) {
    const user = await globalPrisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        telephone: true,
        profilePhoto: true,
        role: true,
        updatedAt: true
      }
    });

    return user;
  }

  // Change user password
  async changePassword(userId: number, currentPassword: string, newPassword: string) {
    const user = await globalPrisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      throw new Error('Mot de passe actuel incorrect');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await globalPrisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });

    return { message: 'Mot de passe changé avec succès' };
  }

  // Get company settings
  async getCompanySettings(entrepriseId: number) {
    const entreprise = await globalPrisma.entreprise.findUnique({
      where: { id: entrepriseId },
      select: {
        id: true,
        name: true,
        logo: true,
        adresse: true,
        email: true,
        adminTelephone: true,
        signaturePath: true,
        devise: true,
        periodeType: true
      }
    });

    if (!entreprise) {
      throw new Error('Entreprise non trouvée');
    }

    // Get PDF config
    const pdfConfig = await entreprisePrisma.pDFConfig.findUnique({
      where: { entrepriseId }
    });

    return {
      ...entreprise,
      pdfConfig: pdfConfig || {
        primaryColor: '#1a365d',
        secondaryColor: '#2563eb',
        fontFamily: 'Helvetica',
        logoPath: null,
        showLogo: false,
        signaturePath: null,
        showSignature: false,
        customText: null
      }
    };
  }

  // Update company settings
  async updateCompanySettings(entrepriseId: number, data: {
    name?: string;
    adresse?: string;
    email?: string;
    adminTelephone?: string;
    logo?: string;
    signaturePath?: string;
  }) {
    const entreprise = await globalPrisma.entreprise.update({
      where: { id: entrepriseId },
      data,
      select: {
        id: true,
        name: true,
        logo: true,
        adresse: true,
        email: true,
        adminTelephone: true,
        signaturePath: true,
        devise: true,
        periodeType: true
      }
    });

    return entreprise;
  }

  // Update PDF config
  async updatePDFConfig(entrepriseId: number, data: {
    primaryColor?: string;
    secondaryColor?: string;
    fontFamily?: string;
    logoPath?: string;
    showLogo?: boolean;
    signaturePath?: string;
    showSignature?: boolean;
    customText?: string;
  }) {
    const pdfConfig = await entreprisePrisma.pDFConfig.upsert({
      where: { entrepriseId },
      update: data,
      create: {
        entrepriseId,
        ...data
      }
    });

    return pdfConfig;
  }

  // Upload file (logo or signature)
  async uploadFile(file: Express.Multer.File, type: 'logo' | 'signature' | 'profile', entrepriseId?: number): Promise<string> {
    const uploadsDir = path.join(process.cwd(), 'uploads', 'settings');

    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const extension = path.extname(file.originalname);
    const filename = `${type}_${entrepriseId || 'user'}_${timestamp}${extension}`;
    const filepath = path.join(uploadsDir, filename);

    // Write file
    fs.writeFileSync(filepath, file.buffer);

    // Return relative path
    return path.relative(process.cwd(), filepath);
  }

  // Delete file
  async deleteFile(filepath: string) {
    const fullPath = path.join(process.cwd(), filepath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }
}