export type UserRole =
  | 'super_admin'
  | 'presidente'
  | 'vice_presidente'
  | 'secretaire_generale'
  | 'secretaire_adjoint'
  | 'tresoriere'
  | 'tresoriere_adjointe'
  | 'responsable_pole'
  | 'membre'
  | 'benevole';

export type MemberCategory =
  | 'Membre fondateur'
  | 'Membre actif'
  | 'Membre sympathisant'
  | "Membre d'honneur"
  | 'Bénévole';

export type OrientationStatus =
  | 'Nouvelle demande'
  | "En cours d'examen"
  | 'Contact à effectuer'
  | 'Orientation proposée'
  | 'Suivi administratif'
  | 'Clôturée';

export type ProjectStatus =
  | 'À préparer'
  | 'Planifié'
  | 'En cours'
  | 'Suspendu'
  | 'Terminé'
  | 'Archivé';

export type PartnershipStatus =
  | 'Prospect'
  | 'Premier contact'
  | 'Discussion en cours'
  | 'Partenaire confirmé'
  | 'Collaboration terminée';

export type LanguageCode = 'fr' | 'wo' | 'en';

export interface UserAccount {
  id?: string;
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  poleId?: string;
  canViewConfidential?: boolean;
  active: boolean;
  createdAt?: unknown;
  lastLoginAt?: unknown;
}

export interface ResourceArticle {
  id: string;
  title: string;
  category:
    | 'Article pédagogique'
    | 'Guide pratique'
    | "Fiche d'information"
    | 'Droits fondamentaux'
    | 'Campagne de prévention';
  summary: string;
  content: string;
  author: string;
  publishedDate: string;
  status: 'publié' | 'brouillon' | 'archivé';
  downloadLabel?: string;
  language: LanguageCode;
}

export interface DirectoryStructure {
  id: string;
  name: string;
  presentation: string;
  domain: string;
  type:
    | 'Service public'
    | 'Association partenaire'
    | 'Structure sociale'
    | 'Organisation spécialisée'
    | "Structure d'écoute"
    | 'Professionnel qualifié';
  city: string;
  address?: string;
  phone: string;
  email?: string;
  accessConditions?: string;
  isEmergency: boolean;
  isOfficialPartner: boolean;
  validated: boolean;
  lastVerifiedAt: string;
}

export interface OrientationRequest {
  id: string;
  referenceCode: string;
  pseudonym?: string;
  contactChannel: 'Téléphone' | 'WhatsApp' | 'Email' | 'Point relais' | 'Sans contact direct';
  contactValue?: string;
  aidType:
    | 'Écoute et soutien moral'
    | 'Orientation sociale'
    | 'Information sur les droits'
    | "Protection et mise à l'abri"
    | 'Accompagnement médical'
    | 'Autre besoin';
  contactPreference:
    | 'Matin (9h-12h)'
    | 'Après-midi (14h-18h)'
    | 'Message écrit uniquement'
    | 'Indifférent';
  shortNote?: string;
  consentAccepted: boolean;
  status: OrientationStatus;
  proposedOrientation?: string;
  assignedToName?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MobilizationSubmission {
  id: string;
  submissionType: 'benevole' | 'partenaire';
  fullNameOrOrg: string;
  email: string;
  phone?: string;
  skillsOrDomain: string;
  availabilityOrProposal: string;
  poleInterest?: string;
  status: 'Nouveau' | 'En examen' | 'Validé' | 'Archivé';
  consentAccepted: boolean;
  createdAt?: unknown;
}

export interface PublicEvent {
  id: string;
  title: string;
  description: string;
  eventType: 'Campagne' | 'Conférence' | 'Atelier' | 'Rencontre communautaire';
  date: string;
  time: string;
  location: string;
  poleId?: string;
  isPublic: boolean;
  participantsCount?: number;
}

export interface AssociationMember {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  category: MemberCategory;
  roleTitle?: string;
  poleId: string;
  skills?: string[];
  status: 'Actif' | 'En attente' | 'Suspendu';
  membershipPaid: boolean;
  joinedAt: string;
  historyNote?: string;
}

export interface OperationalPole {
  id: string;
  code: string;
  name: string;
  description: string;
  leadName: string;
  missions?: string[];
  objectives?: string[];
  programSummary?: string;
  achievementsLog?: string;
}

export interface AssociationProject {
  id: string;
  title: string;
  objectives: string;
  poleId: string;
  leadName: string;
  assignedMembersCount?: number;
  startDate: string;
  dueDate: string;
  status: ProjectStatus;
  progress: number;
  resourcesNeeded?: string;
  reportSummary?: string;
  evaluationResult?: string;
}

export interface MeetingRecord {
  id: string;
  title: string;
  meetingType: 'Bureau exécutif' | 'Assemblée générale' | 'Réunion de pôle' | 'Comité de suivi';
  date: string;
  time: string;
  location: string;
  agenda: string;
  participants?: string[];
  minutesPV?: string;
  decisions?: string;
  actionItems?: string;
  status: 'Programmée' | 'Tenue' | 'Archivée';
}

export interface PartnershipRecord {
  id: string;
  organization: string;
  domain: string;
  contactName: string;
  contactEmail?: string;
  contactPhone?: string;
  status: PartnershipStatus;
  conventionRef?: string;
  lastExchangeNote?: string;
  collaborationHistory?: string;
}

export interface FinancialEntry {
  id: string;
  entryType: 'Recette' | 'Dépense';
  category:
    | 'Cotisation'
    | 'Don'
    | 'Contribution volontaire'
    | 'Subvention'
    | 'Frais opérationnels'
    | 'Activité terrain'
    | 'Communication'
    | 'Aide logistique';
  amountXof: number;
  date: string;
  projectTitle?: string;
  description: string;
  receiptRef?: string;
  recordedBy: string;
}

export interface ObservatorySurvey {
  id: string;
  title: string;
  thematic: string;
  description: string;
  status: 'Active' | 'Clôturée';
  peopleSensitized: number;
  participantsCount: number;
  questions?: string[];
}

export interface ObservatoryResponse {
  id: string;
  surveyId: string;
  thematic: string;
  region: string;
  ageGroup?: string;
  violenceCategory: string;
  needType: string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetCollection: string;
  targetId?: string;
  summary: string;
  createdAt?: unknown;
}
