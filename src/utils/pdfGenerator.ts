import { BulletinSalaire, Payment, PrismaClient } from "@prisma/client";
import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
import path from "path";
import fs from "fs";
import { fileURLToPath } from 'url';

const entreprisePrisma = new PrismaClient();
const globalPrisma = new GlobalPrismaClient();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const defaultPDFConfig = {
  primaryColor: '#1a365d',
  secondaryColor: '#2563eb',
  fontFamily: 'Helvetica',
  logoPath: null,
  showLogo: false,
  signaturePath: null,
  showSignature: false,
  customText: null
};

async function getPDFConfig(entrepriseId: number) {
  try {
    const pdfConfig = await entreprisePrisma.pDFConfig.findUnique({
      where: { entrepriseId }
    });

    const entreprise = await globalPrisma.entreprise.findUnique({
      where: { id: entrepriseId },
      select: { logo: true, signaturePath: true }
    });

    return {
      ...defaultPDFConfig,
      ...pdfConfig,
      logoPath: entreprise?.logo || pdfConfig?.logoPath,
      signaturePath: entreprise?.signaturePath || pdfConfig?.signaturePath,
    };
  } catch (error) {
    console.error('Error fetching PDF config:', error);
    return defaultPDFConfig;
  }
}

export async function generateBulletinPDF(bulletin: BulletinSalaire & { employe: any; payRun?: any; payments: Payment[] }, companyName: string = 'Entreprise XYZ'): Promise<string> {
  const pdfDir = path.join(__dirname, "../../pdfs");
  if (!fs.existsSync(pdfDir)) {
    fs.mkdirSync(pdfDir, { recursive: true });
  }

  const fileName = `bulletin_${bulletin.id}_${Date.now()}.pdf`;
  const filePath = path.join(pdfDir, fileName);

  const pdfConfig = await getPDFConfig(bulletin.entrepriseId);

  const { default: PDFDocument } = await import('pdfkit');

  const doc = new PDFDocument({
    size: 'A5',
    margin: 5
  });

  const writeStream = fs.createWriteStream(filePath);
  doc.pipe(writeStream);

  doc.rect(0, 0, doc.page.width, 60).fill(pdfConfig.primaryColor);

  if (pdfConfig.logoPath && pdfConfig.showLogo && fs.existsSync(path.join(process.cwd(), pdfConfig.logoPath))) {
    try {
      const logoPath = path.join(process.cwd(), pdfConfig.logoPath);
      doc.image(logoPath, 10, 10, { width: 40, height: 40 });
      doc.fillColor('white').fontSize(16).font('Helvetica-Bold').text(companyName.toUpperCase(), 60, 15);
      doc.fontSize(12).text('BULLETIN DE SALAIRE', 60, 30);
      doc.fontSize(8).text(`Période: ${bulletin.mois}`, 60, 45);
      doc.fontSize(7).text(`Référence: BS-${bulletin.id.toString().padStart(6, '0')}`, 60, 55);
    } catch (error) {
      console.error('Error adding logo to PDF:', error);
      doc.fillColor('white').fontSize(16).font('Helvetica-Bold').text(companyName.toUpperCase(), 0, 15, { align: 'center' });
      doc.fontSize(12).text('BULLETIN DE SALAIRE', 0, 30, { align: 'center' });
      doc.fontSize(8).text(`Période: ${bulletin.mois}`, 0, 45, { align: 'center' });
      doc.fontSize(7).text(`Référence: BS-${bulletin.id.toString().padStart(6, '0')}`, 0, 55, { align: 'center' });
    }
  } else {
    doc.fillColor('white').fontSize(16).font('Helvetica-Bold').text(companyName.toUpperCase(), 0, 15, { align: 'center' });
    doc.fontSize(12).text('BULLETIN DE SALAIRE', 0, 30, { align: 'center' });
    doc.fontSize(8).text(`Période: ${bulletin.mois}`, 0, 45, { align: 'center' });
    doc.fontSize(7).text(`Référence: BS-${bulletin.id.toString().padStart(6, '0')}`, 0, 55, { align: 'center' });
  }

  // Reset fill color
  doc.fillColor('black');

  let y = 70;

  // Two-column layout for employee info and payment details
  y += 15; // Top margin

  const columnWidth = (doc.page.width - 60) / 2; // Two columns with 20px gap
  const empLeftX = 20;
  const payRightX = empLeftX + columnWidth + 20;

  // Employee information section - Left column
  doc.rect(empLeftX, y, columnWidth, 90).fill('#f8fafc').stroke('#e2e8f0').lineWidth(1);
  doc.rect(empLeftX + 1, y + 1, columnWidth - 2, 88).fill('#ffffff').stroke('#cbd5e1').lineWidth(0.5);

  // Section title
  doc.fillColor(pdfConfig.primaryColor).fontSize(10).font('Helvetica-Bold').text('INFORMATIONS DE L\'EMPLOYÉ', empLeftX + 10, y + 8);

  // Employee details
  doc.fillColor('#374151').fontSize(8).font('Helvetica');
  doc.text(`Nom: ${bulletin.employe.prenom} ${bulletin.employe.nom}`, empLeftX + 10, y + 25);
  doc.text(`Poste: ${bulletin.employe.poste || 'Non spécifié'}`, empLeftX + 10, y + 40);
  doc.text(`Type contrat: ${bulletin.employe.typeContrat || 'Non spécifié'}`, empLeftX + 10, y + 55);
  doc.text(`Date embauche: ${new Date(bulletin.employe.dateEmbauche).toLocaleDateString('fr-FR')}`, empLeftX + 10, y + 70);
  doc.text(`Téléphone: ${bulletin.employe.telephone || 'Non spécifié'}`, empLeftX + 10, y + 85);

  // Payment details section - Right column
  doc.rect(payRightX, y, columnWidth, 140).fill('#f8fafc').stroke('#e2e8f0').lineWidth(1);
  doc.rect(payRightX + 1, y + 1, columnWidth - 2, 138).fill('#ffffff').stroke('#cbd5e1').lineWidth(0.5);

  // Section title
  doc.fillColor(pdfConfig.primaryColor).fontSize(10).font('Helvetica-Bold').text('DÉTAILS DU PAIEMENT', payRightX + 10, y + 8);

  // Salary calculation details
  doc.fillColor('#374151').fontSize(8).font('Helvetica');
  let payY = y + 25;

  if (bulletin.employe.typeContrat === 'HONORAIRE') {
    doc.text(`Type contrat: Honoraires`, payRightX + 10, payY);
    payY += 12;
    doc.text(`Taux horaire: ${Number(bulletin.salaireBase) / (Number((bulletin as any).heuresTravaillees) || 1)} XOF/heure`, payRightX + 10, payY);
    payY += 12;
    doc.text(`Heures travaillées: ${Number((bulletin as any).heuresTravaillees) || 0} heures`, payRightX + 10, payY);
    payY += 12;
    doc.text(`Salaire brut: ${Number(bulletin.salaireBase)} XOF`, payRightX + 10, payY);
    payY += 12;
  } else {
    doc.text(`Type contrat: ${bulletin.employe.typeContrat || 'Fixe'}`, payRightX + 10, payY);
    payY += 12;
    doc.text(`Salaire de base: ${Number(bulletin.salaireBase)} XOF`, payRightX + 10, payY);
    payY += 12;
  }

  doc.text(`Primes: ${Number(bulletin.primes || 0)} XOF`, payRightX + 10, payY);
  payY += 12;
  doc.text(`Déductions: ${Number(bulletin.deductions || 0)} XOF`, payRightX + 10, payY);
  payY += 12;

  // Highlighted net salary
  doc.rect(payRightX + 10, payY, columnWidth - 20, 20).fill('#dbeafe').stroke('#3b82f6').lineWidth(2);
  doc.fillColor('#1e40af').fontSize(10).font('Helvetica-Bold').text(`${Number(bulletin.salaireNet)} XOF`, payRightX + 10, payY + 6, { width: columnWidth - 20, align: 'center' });
  doc.fillColor('#6b7280').fontSize(6).text('SALAIRE NET À PAYER', payRightX + 10, payY + 16, { width: columnWidth - 20, align: 'center' });

  y += 155; // Height of columns + margin

  // Payment history section
  y += 20; // Increased top margin
  doc.fontSize(9).font('Helvetica-Bold').fillColor(pdfConfig.primaryColor).text('HISTORIQUE DES PAIEMENTS', 5, y);
  y += 8;

  if (bulletin.payments && bulletin.payments.length > 0) {
    const paymentData: string[][] = [['Date', 'Montant', 'Mode', 'Statut']];
    bulletin.payments.forEach(payment => {
      paymentData.push([
        new Date(payment.datePaiement).toLocaleDateString('fr-FR'),
        `${Number(payment.montant)} XOF`,
        payment.modePaiement,
        payment.statut
      ]);
    });

    // Calculate total paid
    const totalPaid = bulletin.payments.reduce((sum, p) => sum + Number(p.montant), 0);
    const remaining = Number(bulletin.salaireNet) - totalPaid;

    paymentData.push(['', 'Total payé:', `${totalPaid} XOF`, '']);
    paymentData.push(['', 'Reste à payer:', `${remaining} XOF`, '']);

    drawTable(doc, paymentData, 5, y, doc.page.width - 10, '#fef3c7', '#92400e', paymentData.length - 1); // Highlight last row
    y += paymentData.length * 15 + 25;
   } else {
     doc.font('Helvetica').fontSize(7).fillColor('#666').text('Aucun paiement effectué pour ce bulletin.', 5, y);
     y += 10;
   }

   // Payment attestation - Improved frame with light background
   y += 20; // Increased top margin
   doc.rect(20, y, doc.page.width - 40, 60).fill('#f9fafb').stroke('#d1d5db').lineWidth(1);
   doc.rect(21, y+1, doc.page.width - 42, 58).fill('#ffffff').stroke('#e5e7eb').lineWidth(0.5);

   // Title centered in red
   doc.fillColor('#dc2626').fontSize(11).font('Helvetica-Bold').text('ATTESTATION DE PAIEMENT', 0, y + 10, { align: 'center' });

   // Attestation text with more padding
   doc.fillColor('#374151').font('Helvetica').fontSize(8);
   doc.text(`Je certifie avoir reçu de ${companyName} la somme de ${Number(bulletin.salaireNet)} XOF en paiement de mon salaire pour la période ${bulletin.mois}.`, 30, y + 25, { width: doc.page.width - 60 });
   doc.text('Ce bulletin constitue une pièce justificative officielle du salaire dû.', 30, y + 40, { width: doc.page.width - 60 });

   y += 75; // Increased height

   // Legal information
   y += 10; // Top margin
   doc.fontSize(8).font('Helvetica-Bold').fillColor(pdfConfig.primaryColor).text('INFORMATIONS LÉGALES', 5, y);
   y += 6;
   doc.font('Helvetica').fontSize(6).fillColor('#666');
   doc.text('Ce bulletin de salaire est établi conformément à la législation du travail en vigueur.', 5, y, { width: doc.page.width - 10 });
   y += 5;
   doc.text('Il constitue une pièce justificative officielle et doit être conservé pendant 5 ans.', 5, y, { width: doc.page.width - 10 });
   y += 10;

   // Signature section - Improved with more space
   const signatureY = Math.max(y + 25, doc.page.height - 90); // Increased margin

   // Signature boxes with increased height
   const boxWidth = 120;
   const boxHeight = 70; // Increased height
   const sigLeftX = 30;
   const sigRightX = doc.page.width - 30 - boxWidth;

   // Employer signature box
   doc.rect(sigLeftX, signatureY, boxWidth, boxHeight).fill('#f8fafc').stroke('#cbd5e1').lineWidth(1);
   doc.fillColor(pdfConfig.primaryColor).fontSize(8).font('Helvetica-Bold').text('SIGNATURE EMPLOYEUR', sigLeftX + 10, signatureY + 5);

   if (pdfConfig.signaturePath && pdfConfig.showSignature && fs.existsSync(path.join(process.cwd(), pdfConfig.signaturePath))) {
     try {
       const signaturePath = path.join(process.cwd(), pdfConfig.signaturePath);
       doc.image(signaturePath, sigLeftX + 10, signatureY + 20, { width: 35, height: 25 });
     } catch (error) {
       console.error('Error adding signature to bulletin PDF:', error);
       // Fallback to longer line
       doc.moveTo(sigLeftX + 10, signatureY + 30).lineTo(sigLeftX + boxWidth - 10, signatureY + 30).stroke(pdfConfig.primaryColor);
     }
   } else {
     // Longer signature line
     doc.moveTo(sigLeftX + 10, signatureY + 30).lineTo(sigLeftX + boxWidth - 10, signatureY + 30).stroke(pdfConfig.primaryColor);
   }

   // Name below in smaller gray text
   doc.fillColor('#9ca3af').fontSize(5).font('Helvetica').text('PROMOBILE', sigLeftX + 10, signatureY + 50);

   // Employee signature box
   doc.rect(sigRightX, signatureY, boxWidth, boxHeight).fill('#f8fafc').stroke('#cbd5e1').lineWidth(1);
   doc.fillColor(pdfConfig.primaryColor).fontSize(8).font('Helvetica-Bold').text('SIGNATURE EMPLOYÉ', sigRightX + 10, signatureY + 5);
   // Longer signature line
   doc.moveTo(sigRightX + 10, signatureY + 30).lineTo(sigRightX + boxWidth - 10, signatureY + 30).stroke(pdfConfig.primaryColor);
   // Name below in smaller gray text
   doc.fillColor('#9ca3af').fontSize(5).font('Helvetica').text('dev doyen', sigRightX + 10, signatureY + 50);

  // Finalize the PDF
  doc.end();

  // Wait for the file to be written
  await new Promise<void>((resolve, reject) => {
    writeStream.on('finish', () => resolve());
    writeStream.on('error', reject);
  });

  // Return relative path from project root
  return path.relative(process.cwd(), filePath);
}

export async function generateRapportPointagePDF(rapport: any, companyName: string = 'Entreprise XYZ'): Promise<string> {
  const pdfDir = path.join(__dirname, "../../pdfs");
  if (!fs.existsSync(pdfDir)) {
    fs.mkdirSync(pdfDir, { recursive: true });
  }

  const fileName = `rapport_pointage_${rapport.employe.id}_${rapport.mois.replace('-', '_')}_${Date.now()}.pdf`;
  const filePath = path.join(pdfDir, fileName);

  // Get PDF configuration
  const pdfConfig = await getPDFConfig(rapport.pointages[0]?.entrepriseId || 1);

  // Dynamic import of pdfkit
  const { default: PDFDocument } = await import('pdfkit');

  // Create a new PDF document
  const doc = new PDFDocument({
    size: 'A4',
    margin: 30
  });

  // Pipe the PDF to a file
  const writeStream = fs.createWriteStream(filePath);
  doc.pipe(writeStream);

  // Company header with logo
  doc.rect(0, 0, doc.page.width, 80).fill(pdfConfig.primaryColor);

  // Add logo if available and enabled
  if (pdfConfig.logoPath && pdfConfig.showLogo && fs.existsSync(path.join(process.cwd(), pdfConfig.logoPath))) {
    try {
      const logoPath = path.join(process.cwd(), pdfConfig.logoPath);
      doc.image(logoPath, 20, 15, { width: 50, height: 50 });
      // Company name with logo
      doc.fillColor('white').fontSize(18).font('Helvetica-Bold').text(companyName.toUpperCase(), 80, 20);
      doc.fontSize(14).text('RAPPORT DE POINTAGE HORAIRE', 80, 40);
      doc.fontSize(10).text(`Période: ${rapport.mois}`, 80, 60);
    } catch (error) {
      console.error('Error adding logo to pointage report PDF:', error);
      // Fallback without logo
      doc.fillColor('white').fontSize(18).font('Helvetica-Bold').text(companyName.toUpperCase(), 0, 20, { align: 'center' });
      doc.fontSize(14).text('RAPPORT DE POINTAGE HORAIRE', 0, 40, { align: 'center' });
      doc.fontSize(10).text(`Période: ${rapport.mois}`, 0, 60, { align: 'center' });
    }
  } else {
    // No logo
    doc.fillColor('white').fontSize(18).font('Helvetica-Bold').text(companyName.toUpperCase(), 0, 20, { align: 'center' });
    doc.fontSize(14).text('RAPPORT DE POINTAGE HORAIRE', 0, 40, { align: 'center' });
    doc.fontSize(10).text(`Période: ${rapport.mois}`, 0, 60, { align: 'center' });
  }

  // Reset fill color
  doc.fillColor('black');

  let y = 100;

  // Employee information section
  doc.fontSize(12).font('Helvetica-Bold').fillColor(pdfConfig.primaryColor).text('INFORMATIONS DE L\'EMPLOYÉ', 20, y);
  y += 10;

  const employeeData = [
    ['Nom complet:', `${rapport.employe.prenom} ${rapport.employe.nom}`],
    ['Poste:', rapport.employe.poste || 'Non spécifié'],
    ['Type de contrat:', 'Horaire'],
    ['Taux horaire:', `${Number(rapport.pointages[0]?.tauxHoraire || 0)} XOF/heure`]
  ];

  drawTable(doc, employeeData, 20, y, doc.page.width - 40, '#e2e8f0', pdfConfig.primaryColor);
  y += employeeData.length * 20 + 30;

  // Pointage details section
  doc.fontSize(12).font('Helvetica-Bold').fillColor(pdfConfig.primaryColor).text('DÉTAIL DES POINTAGES', 20, y);
  y += 10;

  if (rapport.pointages && rapport.pointages.length > 0) {
    const pointageData: string[][] = [['Date', 'Heures travaillées', 'Taux horaire', 'Montant journalier']];

    rapport.pointages.forEach((pointage: any) => {
      pointageData.push([
        new Date(pointage.date).toLocaleDateString('fr-FR'),
        `${Number(pointage.heuresTravaillees || 0)} h`,
        `${Number(pointage.tauxHoraire || 0)} XOF`,
        `${Number(pointage.montantJour || 0)} XOF`
      ]);
    });

    // Add totals
    pointageData.push(['', '', 'Total heures:', `${rapport.totalHeures} h`]);
    pointageData.push(['', '', 'Total montant:', `${rapport.totalMontant} XOF`]);

    drawTable(doc, pointageData, 20, y, doc.page.width - 40, '#f0f9ff', '#2563eb', pointageData.length - 1);
    y += pointageData.length * 20 + 30;
  } else {
    doc.font('Helvetica').fontSize(10).fillColor('#666').text('Aucun pointage enregistré pour cette période.', 20, y);
    y += 15;
  }

  // Summary section
  y += 20;
  doc.fontSize(12).font('Helvetica-Bold').fillColor(pdfConfig.primaryColor).text('RÉSUMÉ', 20, y);
  y += 10;

  const summaryData = [
    ['Total des heures travaillées:', `${rapport.totalHeures} heures`],
    ['Total du montant dû:', `${rapport.totalMontant} XOF`],
    ['Période concernée:', rapport.mois],
    ['Date de génération:', new Date().toLocaleDateString('fr-FR')]
  ];

  drawTable(doc, summaryData, 20, y, doc.page.width - 40, '#fef3c7', '#92400e', 1);
  y += summaryData.length * 20 + 30;

  // Legal information
  y += 20;
  doc.fontSize(10).font('Helvetica-Bold').fillColor(pdfConfig.primaryColor).text('INFORMATIONS LÉGALES', 20, y);
  y += 8;
  doc.font('Helvetica').fontSize(8).fillColor('#666');
  doc.text('Ce rapport de pointage horaire est établi conformément à la législation du travail en vigueur.', 20, y, { width: doc.page.width - 40 });
  y += 5;
  doc.text('Il constitue une pièce justificative officielle des heures travaillées et doit être conservé pendant 5 ans.', 20, y, { width: doc.page.width - 40 });

  // Signature section
  const signatureY = Math.max(y + 40, doc.page.height - 80);
  doc.fontSize(9).font('Helvetica-Bold').fillColor(pdfConfig.primaryColor).text('SIGNATURES', 20, signatureY);

  // Company signature/cachet
  if (pdfConfig.signaturePath && pdfConfig.showSignature && fs.existsSync(path.join(process.cwd(), pdfConfig.signaturePath))) {
    try {
      const signaturePath = path.join(process.cwd(), pdfConfig.signaturePath);
      doc.image(signaturePath, 40, signatureY + 15, { width: 50, height: 35 });
      doc.font('Helvetica').fontSize(6).fillColor('#666').text('Cachet de l\'entreprise', 40, signatureY + 55);
    } catch (error) {
      console.error('Error adding signature to pointage report PDF:', error);
      // Fallback to text signature
      doc.moveTo(40, signatureY + 10).lineTo(110, signatureY + 10).stroke(pdfConfig.primaryColor);
      doc.font('Helvetica').fontSize(6).fillColor('#666').text('Signature de l\'employeur', 40, signatureY + 15);
    }
  } else {
    // Text signature
    doc.moveTo(40, signatureY + 10).lineTo(110, signatureY + 10).stroke(pdfConfig.primaryColor);
    doc.font('Helvetica').fontSize(6).fillColor('#666').text('Signature de l\'employeur', 40, signatureY + 15);
  }

  // Employee signature
  doc.moveTo(doc.page.width - 110, signatureY + 10).lineTo(doc.page.width - 40, signatureY + 10).stroke(pdfConfig.primaryColor);
  doc.font('Helvetica').fontSize(6).fillColor('#666').text('Signature de l\'employé', doc.page.width - 110, signatureY + 15);

  // Finalize the PDF
  doc.end();

  // Wait for the file to be written
  await new Promise<void>((resolve, reject) => {
    writeStream.on('finish', () => resolve());
    writeStream.on('error', reject);
  });

  // Return relative path from project root
  return path.relative(process.cwd(), filePath);
}

export async function generateAvanceReceiptPDF(avance: any, companyName: string = 'Entreprise XYZ'): Promise<string> {
  const pdfDir = path.join(__dirname, "../../pdfs");
  if (!fs.existsSync(pdfDir)) {
    fs.mkdirSync(pdfDir, { recursive: true });
  }

  const fileName = `avance_${avance.id}_${Date.now()}.pdf`;
  const filePath = path.join(pdfDir, fileName);

  // Get PDF configuration
  const pdfConfig = await getPDFConfig(avance.entrepriseId);

  // Dynamic import of pdfkit
  const { default: PDFDocument } = await import('pdfkit');

  // Create a new PDF document
  const doc = new PDFDocument({
    size: 'A5',
    margin: 5
  });

  // Pipe the PDF to a file
  const writeStream = fs.createWriteStream(filePath);
  doc.pipe(writeStream);

  // Company header with logo
  doc.rect(0, 0, doc.page.width, 60).fill(pdfConfig.secondaryColor);

  // Add logo if available and enabled
  if (pdfConfig.logoPath && pdfConfig.showLogo && fs.existsSync(path.join(process.cwd(), pdfConfig.logoPath))) {
    try {
      const logoPath = path.join(process.cwd(), pdfConfig.logoPath);
      doc.image(logoPath, 10, 10, { width: 40, height: 40 });
      // Company name with logo
      doc.fillColor('white').fontSize(16).font('Helvetica-Bold').text(companyName.toUpperCase(), 60, 15);
      doc.fontSize(12).text('REÇU D\'AVANCE/PRÊT', 60, 30);
      doc.fontSize(8).text(`Référence: AV-${avance.id.toString().padStart(6, '0')}`, 60, 45);
      doc.fontSize(7).text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 60, 55);
    } catch (error) {
      console.error('Error adding logo to avance PDF:', error);
      // Fallback without logo
      doc.fillColor('white').fontSize(16).font('Helvetica-Bold').text(companyName.toUpperCase(), 0, 15, { align: 'center' });
      doc.fontSize(12).text('REÇU D\'AVANCE/PRÊT', 0, 30, { align: 'center' });
      doc.fontSize(8).text(`Référence: AV-${avance.id.toString().padStart(6, '0')}`, 0, 45, { align: 'center' });
      doc.fontSize(7).text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 0, 55, { align: 'center' });
    }
  } else {
    // No logo
    doc.fillColor('white').fontSize(16).font('Helvetica-Bold').text(companyName.toUpperCase(), 0, 15, { align: 'center' });
    doc.fontSize(12).text('REÇU D\'AVANCE/PRÊT', 0, 30, { align: 'center' });
    doc.fontSize(8).text(`Référence: AV-${avance.id.toString().padStart(6, '0')}`, 0, 45, { align: 'center' });
    doc.fontSize(7).text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 0, 55, { align: 'center' });
  }

  // Reset fill color
  doc.fillColor('black');

  let y = 70;

  // Employee information section
  y += 10; // Top margin
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#2563eb').text('INFORMATIONS DE L\'EMPLOYÉ', 5, y);
  y += 8;

  const employeeData = [
    ['Nom complet:', `${avance.employe.prenom} ${avance.employe.nom}`],
    ['Poste:', avance.employe.poste || 'Non spécifié'],
    ['Type d\'avance:', avance.type === 'AVANCE' ? 'Avance sur salaire' : 'Prêt']
  ];

  drawTable(doc, employeeData, 5, y, doc.page.width - 10, '#e0f2fe', '#2563eb');
  y += employeeData.length * 15 + 25;

  // Avance details section
  y += 10; // Top margin
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#2563eb').text('DÉTAILS DE L\'AVANCE/PRÊT', 5, y);
  y += 8;

  const avanceData = [
    ['Montant demandé:', `${Number(avance.montantDemande)} XOF`],
    ['Montant accordé:', `${Number(avance.montantAccorde || avance.montantDemande)} XOF`],
    ['Motif:', avance.motif || 'Non spécifié'],
    ['Date de demande:', new Date(avance.dateDemande).toLocaleDateString('fr-FR')],
    ['Statut:', avance.statut === 'ACCEPTE_ADMIN' ? 'Approuvé' : avance.statut === 'ACCEPTE_CAISSIER' ? 'En attente validation admin' : avance.statut]
  ];

  drawTable(doc, avanceData, 5, y, doc.page.width - 10, '#fef3c7', '#92400e', 1); // Highlight montant accordé
  y += avanceData.length * 15 + 25;

  // Terms and conditions
  y += 10; // Top margin
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#dc2626').text('CONDITIONS ET ENGAGEMENTS', 5, y, { align: 'center' });
  y += 8;
  doc.fillColor('#374151').font('Helvetica').fontSize(7);
  doc.text(`Je certifie avoir reçu de ${companyName} la somme de ${Number(avance.montantAccorde || avance.montantDemande)} XOF au titre d'une ${avance.type === 'AVANCE' ? 'avance sur salaire' : 'prêt'}.`, 5, y, { align: 'center', width: doc.page.width - 10 });
  y += 10;

  if (avance.type === 'AVANCE') {
    doc.text('Cette avance sera automatiquement déduite de mon prochain salaire selon les termes convenus.', 5, y, { align: 'center', width: doc.page.width - 10 });
  } else {
    doc.text('Ce prêt sera remboursé selon les modalités convenues avec l\'employeur.', 5, y, { align: 'center', width: doc.page.width - 10 });
  }
  y += 10;

  doc.text('Ce reçu constitue une pièce justificative officielle de l\'opération effectuée.', 5, y, { align: 'center', width: doc.page.width - 10 });
  y += 10;

  // Signature section
  const signatureY = Math.max(y, doc.page.height - 60);

  // Company signature/cachet
  doc.fontSize(7).font('Helvetica-Bold').fillColor('#2563eb').text('SIGNATURE DE L\'EMPLOYEUR', 30, signatureY);

  if (pdfConfig.signaturePath && pdfConfig.showSignature && fs.existsSync(path.join(process.cwd(), pdfConfig.signaturePath))) {
    try {
      const signaturePath = path.join(process.cwd(), pdfConfig.signaturePath);
      doc.image(signaturePath, 30, signatureY + 10, { width: 40, height: 30 });
      doc.font('Helvetica').fontSize(5).fillColor('#666').text(companyName, 30, signatureY + 45);
    } catch (error) {
      console.error('Error adding signature to avance PDF:', error);
      // Fallback to text signature
      doc.moveTo(30, signatureY + 6).lineTo(100, signatureY + 6).stroke('#2563eb');
      doc.font('Helvetica').fontSize(5).fillColor('#666').text(companyName, 30, signatureY + 10);
    }
  } else {
    // Text signature
    doc.moveTo(30, signatureY + 6).lineTo(100, signatureY + 6).stroke('#2563eb');
    doc.font('Helvetica').fontSize(5).fillColor('#666').text(companyName, 30, signatureY + 10);
  }

  // Employee signature
  doc.fontSize(7).font('Helvetica-Bold').fillColor('#2563eb').text('SIGNATURE DE L\'EMPLOYÉ', doc.page.width - 100, signatureY);
  doc.moveTo(doc.page.width - 100, signatureY + 6).lineTo(doc.page.width - 30, signatureY + 6).stroke('#2563eb');
  doc.font('Helvetica').fontSize(5).fillColor('#666').text(`${avance.employe.prenom} ${avance.employe.nom}`, doc.page.width - 100, signatureY + 10);

  // Finalize the PDF
  doc.end();

  // Wait for the file to be written
  await new Promise<void>((resolve, reject) => {
    writeStream.on('finish', () => resolve());
    writeStream.on('error', reject);
  });

  // Return relative path from project root
  return path.relative(process.cwd(), filePath);
}

// Helper function to draw tables
function drawTable(doc: any, data: string[][], x: number, y: number, width: number, headerColor: string, borderColor: string, highlightRow?: number) {
  const rowHeight = 15;
  const colWidth = width / data[0].length;

  data.forEach((row, rowIndex) => {
    const isHeader = rowIndex === 0;
    const isHighlighted = highlightRow !== undefined && rowIndex === highlightRow;

    // Row background
    let bgColor = isHeader ? headerColor : (isHighlighted ? '#dbeafe' : '#ffffff');
    doc.rect(x, y + rowIndex * rowHeight, width, rowHeight).fill(bgColor);

    // Row border
    doc.rect(x, y + rowIndex * rowHeight, width, rowHeight).stroke(borderColor);

    // Cell content
    row.forEach((cell, colIndex) => {
      const cellX = x + colIndex * colWidth + 5;
      const cellY = y + rowIndex * rowHeight + 8;

      doc.fillColor(isHeader ? '#ffffff' : (isHighlighted ? '#1e40af' : '#000000'))
         .font(isHeader ? 'Helvetica-Bold' : 'Helvetica')
         .fontSize(isHeader ? 9 : 8)
         .text(cell.toString(), cellX, cellY, { width: colWidth - 10, height: rowHeight - 10 });
    });
  });
}

export async function generatePaymentReceiptPDF(payment: Payment & { bulletin: BulletinSalaire & { employe: any } }, companyName: string = 'Entreprise XYZ'): Promise<string> {
  const pdfDir = path.join(__dirname, "../../pdfs");
  if (!fs.existsSync(pdfDir)) {
    fs.mkdirSync(pdfDir, { recursive: true });
  }

  const fileName = `receipt_${payment.id}_${Date.now()}.pdf`;
  const filePath = path.join(pdfDir, fileName);

  // Get PDF configuration
  const pdfConfig = await getPDFConfig(payment.bulletin.entrepriseId);

  // Dynamic import of pdfkit
  const { default: PDFDocument } = await import('pdfkit');

  // Create a new PDF document
  const doc = new PDFDocument({
    size: 'A4',
    margin: 20
  });

  // Pipe the PDF to a file
  const writeStream = fs.createWriteStream(filePath);
  doc.pipe(writeStream);

  // Modern header with gradient effect
  // Background gradient simulation with layers
  doc.rect(0, 0, doc.page.width, 80).fill(pdfConfig.primaryColor); // Use primary color
  doc.rect(0, 60, doc.page.width, 20).fill(pdfConfig.secondaryColor); // Use secondary color

  // Add subtle border
  doc.rect(0, 0, doc.page.width, 80).stroke(pdfConfig.primaryColor).lineWidth(2);

  // Add logo if available and enabled
  if (pdfConfig.logoPath && pdfConfig.showLogo && fs.existsSync(path.join(process.cwd(), pdfConfig.logoPath))) {
    try {
      const logoPath = path.join(process.cwd(), pdfConfig.logoPath);
      doc.image(logoPath, 20, 15, { width: 50, height: 50 });
      // Company name with logo
      doc.fillColor('white').fontSize(18).font('Helvetica-Bold').text(companyName.toUpperCase(), 80, 20);
      doc.fontSize(14).text('REÇU DE PAIEMENT', 80, 40);
      doc.fontSize(10).text(`Référence: REC-${payment.id.toString().padStart(6, '0')}`, 80, 60);
      doc.fontSize(8).text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 80, 75);
    } catch (error) {
      console.error('Error adding logo to receipt PDF:', error);
      // Fallback without logo
      doc.fillColor('white').fontSize(18).font('Helvetica-Bold').text(companyName.toUpperCase(), 0, 20, { align: 'center' });
      doc.fontSize(14).text('REÇU DE PAIEMENT', 0, 40, { align: 'center' });
      doc.fontSize(10).text(`Référence: REC-${payment.id.toString().padStart(6, '0')}`, 0, 60, { align: 'center' });
      doc.fontSize(8).text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 0, 75, { align: 'center' });
    }
  } else {
    // No logo
    doc.fillColor('white').fontSize(18).font('Helvetica-Bold').text(companyName.toUpperCase(), 0, 20, { align: 'center' });
    doc.fontSize(14).text('REÇU DE PAIEMENT', 0, 40, { align: 'center' });
    doc.fontSize(10).text(`Référence: REC-${payment.id.toString().padStart(6, '0')}`, 0, 60, { align: 'center' });
    doc.fontSize(8).text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 0, 75, { align: 'center' });
  }

  // Reset fill color
  doc.fillColor('black');

  let y = 100;

  // Vertical layout for employee info and payment details
  y += 15; // Top margin

  const sectionWidth = doc.page.width - 40;
  const sectionX = 20;

  // Employee information section - Full width
  doc.rect(sectionX, y, sectionWidth, 70).fill('#f8fafc').stroke('#e2e8f0').lineWidth(1);
  doc.rect(sectionX + 1, y + 1, sectionWidth - 2, 68).fill('#ffffff').stroke('#cbd5e1').lineWidth(0.5);

  // Section title
  doc.fillColor('#1e40af').fontSize(10).font('Helvetica-Bold').text('INFORMATIONS DE L\'EMPLOYÉ', sectionX + 10, y + 8);

  // Employee details
  doc.fillColor('#374151').fontSize(8).font('Helvetica');
  doc.text(`Nom: ${payment.bulletin.employe.prenom} ${payment.bulletin.employe.nom}`, sectionX + 10, y + 25);
  doc.text(`Poste: ${payment.bulletin.employe.poste || 'Non spécifié'}`, sectionX + 10, y + 40);
  doc.text(`Période: ${payment.bulletin.mois}`, sectionX + 10, y + 55);

  y += 70 + 20; // Height + margin

  // Payment details section - Full width
  doc.rect(sectionX, y, sectionWidth, 90).fill('#f8fafc').stroke('#e2e8f0').lineWidth(1);
  doc.rect(sectionX + 1, y + 1, sectionWidth - 2, 88).fill('#ffffff').stroke('#cbd5e1').lineWidth(0.5);

  // Section title
  doc.fillColor('#1e40af').fontSize(10).font('Helvetica-Bold').text('DÉTAILS DU PAIEMENT', sectionX + 10, y + 8);

  // Highlighted amount box
  doc.rect(sectionX + 10, y + 20, sectionWidth - 20, 25).fill('#dbeafe').stroke('#3b82f6').lineWidth(2);
  doc.fillColor('#1e40af').fontSize(14).font('Helvetica-Bold').text(`${Number(payment.montant)} XOF`, sectionX + 10, y + 28, { width: sectionWidth - 20, align: 'center' });
  doc.fillColor('#6b7280').fontSize(7).text('MONTANT PAYÉ', sectionX + 10, y + 45, { width: sectionWidth - 20, align: 'center' });

  // Other payment details
  doc.fillColor('#374151').fontSize(8).font('Helvetica');
  doc.text(`Mode: ${payment.modePaiement}`, sectionX + 10, y + 60);
  doc.text(`Date: ${new Date(payment.datePaiement).toLocaleDateString('fr-FR')}`, sectionX + 10, y + 75);
  doc.text(`N° reçu: ${payment.numeroRecu || `AUTO-${payment.id}`}`, sectionX + 10, y + 85);

  y += 90 + 20; // Height + margin

  // Payment attestation - Improved frame with light background
  y += 20; // Increased top margin

  // Attestation box with pale blue background and subtle border
  doc.rect(20, y, doc.page.width - 40, 60).fill('#f0f8ff').stroke('#d1d5db').lineWidth(1);
  doc.rect(21, y+1, doc.page.width - 42, 58).fill('#ffffff').stroke('#e5e7eb').lineWidth(0.5);

  // Title centered in red
  doc.fillColor('#dc2626').fontSize(11).font('Helvetica-Bold').text('ATTESTATION DE PAIEMENT', 0, y + 10, { align: 'center' });

  // Attestation text with more padding
  doc.fillColor('#374151').font('Helvetica').fontSize(8);
  doc.text(`Je certifie avoir reçu de ${companyName} la somme de ${Number(payment.montant)} XOF en paiement de mon salaire pour la période ${payment.bulletin.mois}.`, 30, y + 25, { width: doc.page.width - 60 });
  doc.text('Ce reçu constitue une pièce justificative officielle du paiement effectué.', 30, y + 40, { width: doc.page.width - 60 });

  y += 75; // Increased height

  // Signature section - Improved with more space
  const signatureY = Math.max(y + 25, doc.page.height - 90); // Increased margin

  // Signature boxes with increased height
  const boxWidth = 120;
  const boxHeight = 70; // Increased height
  const sigLeftX = 30;
  const sigRightX = doc.page.width - 30 - boxWidth;

  // Employer signature box
  doc.rect(sigLeftX, signatureY, boxWidth, boxHeight).fill('#f8fafc').stroke('#cbd5e1').lineWidth(1);
  doc.fillColor('#1e40af').fontSize(8).font('Helvetica-Bold').text('SIGNATURE EMPLOYEUR', sigLeftX + 10, signatureY + 5);

  if (pdfConfig.signaturePath && pdfConfig.showSignature && fs.existsSync(path.join(process.cwd(), pdfConfig.signaturePath))) {
    try {
      const signaturePath = path.join(process.cwd(), pdfConfig.signaturePath);
      doc.image(signaturePath, sigLeftX + 10, signatureY + 20, { width: 35, height: 25 });
    } catch (error) {
      console.error('Error adding signature to receipt PDF:', error);
      // Fallback to longer line
      doc.moveTo(sigLeftX + 10, signatureY + 30).lineTo(sigLeftX + boxWidth - 10, signatureY + 30).stroke('#1e40af');
    }
  } else {
    // Longer signature line
    doc.moveTo(sigLeftX + 10, signatureY + 30).lineTo(sigLeftX + boxWidth - 10, signatureY + 30).stroke('#1e40af');
  }

  // Name below in smaller gray text
  doc.fillColor('#9ca3af').fontSize(5).font('Helvetica').text('PROMOBILE', sigLeftX + 10, signatureY + 50);

  // Employee signature box
  doc.rect(sigRightX, signatureY, boxWidth, boxHeight).fill('#f8fafc').stroke('#cbd5e1').lineWidth(1);
  doc.fillColor('#1e40af').fontSize(8).font('Helvetica-Bold').text('SIGNATURE EMPLOYÉ', sigRightX + 10, signatureY + 5);
  // Longer signature line
  doc.moveTo(sigRightX + 10, signatureY + 30).lineTo(sigRightX + boxWidth - 10, signatureY + 30).stroke('#1e40af');
  // Name below in smaller gray text
  doc.fillColor('#9ca3af').fontSize(5).font('Helvetica').text(`${payment.bulletin.employe.prenom} ${payment.bulletin.employe.nom}`, sigRightX + 10, signatureY + 50);

  // Finalize the PDF
  doc.end();

  // Wait for the file to be written
  await new Promise<void>((resolve, reject) => {
    writeStream.on('finish', () => resolve());
    writeStream.on('error', reject);
  });

  // Return relative path from project root
  return path.relative(process.cwd(), filePath);
}