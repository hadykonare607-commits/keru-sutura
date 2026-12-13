import type { UserAccount, UserRole } from './types';

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super administrateur',
  presidente: 'Présidente',
  vice_presidente: 'Vice-présidente',
  secretaire_generale: 'Secrétaire générale',
  secretaire_adjoint: 'Secrétaire général adjoint',
  tresoriere: 'Trésorière',
  tresoriere_adjointe: 'Trésorière adjointe',
  responsable_pole: 'Responsable de pôle',
  membre: 'Membre',
  benevole: 'Bénévole',
};

export type BackofficeModule =
  | 'dashboard'
  | 'orientations'
  | 'members'
  | 'poles'
  | 'projects'
  | 'meetings'
  | 'partnerships'
  | 'finances'
  | 'observatory'
  | 'editorial'
  | 'admin';

export interface UserPermissions {
  canAccessBackoffice: boolean;
  canViewConfidentialOrientations: boolean;
  canManageMembers: boolean;
  canManagePoles: boolean;
  canManageProjects: boolean;
  canManageMeetingsPV: boolean;
  canManagePartnerships: boolean;
  canViewFinances: boolean;
  canManageFinances: boolean;
  canManageEditorial: boolean;
  canManageObservatory: boolean;
  canManageUsersAndAudit: boolean;
}

export function getPermissionsForUser(user: UserAccount | null): UserPermissions {
  if (!user || !user.active) {
    return {
      canAccessBackoffice: false,
      canViewConfidentialOrientations: false,
      canManageMembers: false,
      canManagePoles: false,
      canManageProjects: false,
      canManageMeetingsPV: false,
      canManagePartnerships: false,
      canViewFinances: false,
      canManageFinances: false,
      canManageEditorial: false,
      canManageObservatory: false,
      canManageUsersAndAudit: false,
    };
  }

  const r = user.role;
  const isSuper = r === 'super_admin';
  const isExecutive =
    isSuper || r === 'presidente' || r === 'vice_presidente' || r === 'secretaire_generale';
  const isSecretary = isExecutive || r === 'secretaire_adjoint';
  const isFinance = isSuper || r === 'presidente' || r === 'tresoriere' || r === 'tresoriere_adjointe';
  const isPoleLead = r === 'responsable_pole';

  // Pole leads CANNOT view confidential orientation requests by default.
  // Only the executive leadership or an explicitly authorized Accompagnement pole lead can.
  const canViewConfidentialOrientations =
    isExecutive ||
    (isPoleLead &&
      user.poleId === 'pole-accompagnement' &&
      user.canViewConfidential === true);

  return {
    canAccessBackoffice: true,
    canViewConfidentialOrientations,
    canManageMembers: isExecutive,
    canManagePoles: isExecutive || isPoleLead,
    canManageProjects: isExecutive || isPoleLead || isSecretary,
    canManageMeetingsPV: isSecretary,
    canManagePartnerships: isExecutive || isPoleLead,
    canViewFinances: isFinance,
    canManageFinances: isFinance,
    canManageEditorial: isExecutive || isPoleLead,
    canManageObservatory: isExecutive || isPoleLead,
    canManageUsersAndAudit: isSuper || isExecutive,
  };
}

export function canOpenModule(user: UserAccount | null, mod: BackofficeModule): boolean {
  const perms = getPermissionsForUser(user);
  if (!perms.canAccessBackoffice) return false;

  switch (mod) {
    case 'dashboard':
    case 'poles':
    case 'projects':
    case 'meetings':
    case 'partnerships':
    case 'observatory':
      return true;
    case 'orientations':
      return perms.canViewConfidentialOrientations;
    case 'finances':
      return perms.canViewFinances;
    case 'members':
    case 'editorial':
      return perms.canAccessBackoffice;
    case 'admin':
      return perms.canManageUsersAndAudit;
    default:
      return false;
  }
}
