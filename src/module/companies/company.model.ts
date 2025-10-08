export interface CompanyData {
  name: string;
  logo?: string;
  adresse: string;
  devise?: string;
  periodeType?: "MENSUELLE" | "HEBDOMADAIRE" | "JOURNALIERE";
  dbSecretId: string;
}

export interface CreateCompanyData extends CompanyData {
  // Pour créer une entreprise avec un admin initial
  adminNom: string;
  adminPrenom: string;
  adminTelephone: string;
}

export interface CreateCaissierData {
  caissierNom: string;
  caissierPrenom: string;
  caissierTelephone: string;
}
