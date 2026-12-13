import type { OrientationStatus } from './types';

export function generateOrientationReference(year = new Date().getFullYear()): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `RN-${year}-${suffix}`;
}

export interface OrientationInput {
  pseudonym?: string;
  contactChannel: string;
  contactValue?: string;
  aidType: string;
  contactPreference: string;
  shortNote?: string;
  consentAccepted: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateOrientationInput(input: OrientationInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.consentAccepted) {
    errors.consentAccepted =
      'Votre consentement éclairé est nécessaire pour enregistrer votre demande en toute confidentialité.';
  }

  if (!input.aidType) {
    errors.aidType = "Veuillez sélectionner le type général d'accompagnement recherché.";
  }

  if (!input.contactChannel) {
    errors.contactChannel = 'Veuillez choisir un moyen de contact souhaité.';
  }

  if (
    input.contactChannel !== 'Sans contact direct' &&
    input.contactChannel !== 'Point relais' &&
    (!input.contactValue || input.contactValue.trim().length < 4)
  ) {
    errors.contactValue =
      'Veuillez indiquer une coordonnée minimale ou sélectionner « Sans contact direct ».';
  }

  if (input.pseudonym && input.pseudonym.trim().length > 80) {
    errors.pseudonym = 'Le pseudonyme ne doit pas dépasser 80 caractères.';
  }

  if (input.shortNote && input.shortNote.trim().length > 500) {
    errors.shortNote = 'La note ne doit pas dépasser 500 caractères.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface MobilizationInput {
  submissionType: 'benevole' | 'partenaire';
  fullNameOrOrg: string;
  email: string;
  phone?: string;
  skillsOrDomain: string;
  availabilityOrProposal: string;
  consentAccepted: boolean;
}

export function validateMobilizationInput(input: MobilizationInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.fullNameOrOrg || input.fullNameOrOrg.trim().length < 2) {
    errors.fullNameOrOrg =
      input.submissionType === 'benevole'
        ? 'Veuillez saisir votre nom ou prénom.'
        : "Veuillez saisir le nom de l'organisation.";
  }

  if (!input.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Veuillez indiquer une adresse e-mail valide.';
  }

  if (!input.skillsOrDomain || input.skillsOrDomain.trim().length < 3) {
    errors.skillsOrDomain =
      input.submissionType === 'benevole'
        ? 'Veuillez préciser vos compétences ou centres d’intérêt.'
        : "Veuillez préciser votre domaine d'intervention.";
  }

  if (!input.availabilityOrProposal || input.availabilityOrProposal.trim().length < 5) {
    errors.availabilityOrProposal =
      input.submissionType === 'benevole'
        ? 'Veuillez préciser vos disponibilités.'
        : 'Veuillez décrire brièvement votre proposition de collaboration.';
  }

  if (!input.consentAccepted) {
    errors.consentAccepted = 'Veuillez accepter la politique de confidentialité pour envoyer le formulaire.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export const ORIENTATION_STATUS_ORDER: OrientationStatus[] = [
  'Nouvelle demande',
  "En cours d'examen",
  'Contact à effectuer',
  'Orientation proposée',
  'Suivi administratif',
  'Clôturée',
];

export function canTransitionOrientationStatus(
  from: OrientationStatus,
  to: OrientationStatus,
  isSuperAdmin: boolean,
): boolean {
  if (from === 'Clôturée' && !isSuperAdmin) {
    return false;
  }
  return ORIENTATION_STATUS_ORDER.includes(to);
}
