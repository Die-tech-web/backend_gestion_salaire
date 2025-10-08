// Types for Avances module
export interface Avance {
  id: number;
  entrepriseId: number;
  employeId: number;
  type: 'AVANCE' | 'PRET';
  montantDemande: number;
  montantAccorde?: number;
  motif?: string;
  statut: 'DEMANDE' | 'ACCEPTE_CAISSIER' | 'ACCEPTE_ADMIN' | 'REJETE' | 'REMBOURSE';
  dateDemande: Date;
  dateApprobation?: Date;
  approuvePar?: string;
  commentaires?: string;
  pdfPath?: string;
  createdAt: Date;
  updatedAt: Date;
  employe?: {
    id: number;
    nom: string;
    prenom: string;
    poste?: string;
  };
}

export interface CreateAvanceDTO {
  employeId: number;
  type: 'AVANCE' | 'PRET';
  montantDemande: number;
  motif?: string;
}

export interface UpdateAvanceDTO {
  montantAccorde?: number;
  statut?: string;
  commentaires?: string;
}

export interface AvanceStats {
  totalAvances: number;
  totalMontantAccorde: number;
  avancesEnAttente: number;
  avancesApprouvees: number;
  avancesRemboursees: number;
}