// Types for Conges module
export interface Conge {
  id: number;
  entrepriseId: number;
  employeId: number;
  type: 'ANNUEL' | 'MALADIE' | 'MATERNITE' | 'AUTRE';
  dateDebut: Date;
  dateFin: Date;
  motif?: string;
  statut: 'DEMANDE' | 'APPROUVE' | 'REJETE';
  dateDemande: Date;
  approuvePar?: string;
  commentaires?: string;
  createdAt: Date;
  updatedAt: Date;
  employe?: {
    id: number;
    nom: string;
    prenom: string;
    poste?: string;
  };
}

export interface CreateCongeDTO {
  employeId: number;
  type: 'ANNUEL' | 'MALADIE' | 'MATERNITE' | 'AUTRE';
  dateDebut: Date;
  dateFin: Date;
  motif?: string;
}

export interface UpdateCongeDTO {
  type?: string;
  dateDebut?: Date;
  dateFin?: Date;
  motif?: string;
  statut?: string;
  commentaires?: string;
}

export interface CongesStats {
  totalConges: number;
  congesEnAttente: number;
  congesApprouves: number;
  congesRejetes: number;
}