import { PrismaClient } from './node_modules/@prisma/client';
import path from 'path';
import fs from 'fs';

const entreprisePrisma = new PrismaClient();

async function fixPdfPaths() {
  console.log('🔍 Vérification des chemins PDF existants...');

  try {
    // Récupérer tous les paiements avec pdfPath
    const payments = await entreprisePrisma.payment.findMany({
      where: {
        pdfPath: {
          not: null
        }
      },
      select: {
        id: true,
        pdfPath: true,
        bulletin: {
          select: {
            employe: {
              select: {
                nom: true,
                prenom: true
              }
            }
          }
        }
      }
    });

    console.log(`📊 Trouvé ${payments.length} paiements avec PDF`);

    for (const payment of payments) {
      if (payment.pdfPath) {
        console.log(`\n💰 Paiement ID ${payment.id}:`);
        console.log(`   Employé: ${payment.bulletin.employe.prenom} ${payment.bulletin.employe.nom}`);
        console.log(`   Chemin actuel: ${payment.pdfPath}`);

        // Vérifier si le fichier existe
        const fullPath = path.isAbsolute(payment.pdfPath)
          ? payment.pdfPath
          : path.join(process.cwd(), payment.pdfPath);

        const exists = fs.existsSync(fullPath);
        console.log(`   Fichier existe: ${exists ? '✅' : '❌'}`);

        if (!exists) {
          console.log(`   ❌ Fichier manquant: ${fullPath}`);
        } else if (path.isAbsolute(payment.pdfPath)) {
          // Convertir le chemin absolu en relatif
          const relativePath = path.relative(process.cwd(), payment.pdfPath);
          console.log(`   🔄 Conversion en chemin relatif: ${relativePath}`);

          await entreprisePrisma.payment.update({
            where: { id: payment.id },
            data: { pdfPath: relativePath }
          });

          console.log(`   ✅ Chemin mis à jour en base de données`);
        } else {
          console.log(`   ✅ Chemin déjà relatif`);
        }
      }
    }

    console.log('\n🎉 Vérification terminée!');

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  } finally {
    await entreprisePrisma.$disconnect();
  }
}

// Exécuter le script
fixPdfPaths();