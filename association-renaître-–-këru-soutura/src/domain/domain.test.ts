import test from 'node:test';
import assert from 'node:assert/strict';
import { getPermissionsForUser, canOpenModule } from './permissions';
import {
  validateOrientationInput,
  validateMobilizationInput,
  canTransitionOrientationStatus,
  generateOrientationReference,
} from './validators';
import { computeDashboardMetrics, aggregateFinancialByMonth, formatXof } from './analytics';
import type { UserAccount } from './types';

test('default responsable_pole cannot view confidential orientation requests', () => {
  const poleLead: UserAccount = {
    uid: 'u1',
    email: 'lead@renaitre.sn',
    displayName: 'Awa Diop',
    role: 'responsable_pole',
    poleId: 'pole-communication',
    active: true,
  };
  const perms = getPermissionsForUser(poleLead);
  assert.equal(perms.canAccessBackoffice, true);
  assert.equal(perms.canViewConfidentialOrientations, false);
  assert.equal(perms.canViewFinances, false);
  assert.equal(canOpenModule(poleLead, 'orientations'), false);
  assert.equal(canOpenModule(poleLead, 'finances'), false);
});

test('explicitly authorized Accompagnement pole lead can view orientations', () => {
  const lead: UserAccount = {
    uid: 'u2',
    email: 'acc@renaitre.sn',
    displayName: 'Mariama Ndiaye',
    role: 'responsable_pole',
    poleId: 'pole-accompagnement',
    canViewConfidential: true,
    active: true,
  };
  const perms = getPermissionsForUser(lead);
  assert.equal(perms.canViewConfidentialOrientations, true);
  assert.equal(canOpenModule(lead, 'orientations'), true);
  assert.equal(canOpenModule(lead, 'finances'), false);
});

test('tresoriere can view and manage finances but not confidential orientations', () => {
  const treasurer: UserAccount = {
    uid: 'u3',
    email: 'tresoriere@renaitre.sn',
    displayName: 'Fatou Sall',
    role: 'tresoriere',
    active: true,
  };
  const perms = getPermissionsForUser(treasurer);
  assert.equal(perms.canViewFinances, true);
  assert.equal(perms.canManageFinances, true);
  assert.equal(perms.canViewConfidentialOrientations, false);
});

test('inactive user receives zero permissions', () => {
  const inactive: UserAccount = {
    uid: 'u4',
    email: 'pending@renaitre.sn',
    displayName: 'Pending',
    role: 'super_admin',
    active: false,
  };
  assert.equal(getPermissionsForUser(inactive).canAccessBackoffice, false);
});

test('orientation validation enforces consent and contact channel consistency', () => {
  const invalid = validateOrientationInput({
    contactChannel: 'Téléphone',
    contactValue: '',
    aidType: 'Écoute et soutien moral',
    contactPreference: 'Matin (9h-12h)',
    consentAccepted: false,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.consentAccepted);
  assert.ok(invalid.errors.contactValue);

  const validMinimal = validateOrientationInput({
    contactChannel: 'Sans contact direct',
    aidType: 'Information sur les droits',
    contactPreference: 'Indifférent',
    consentAccepted: true,
  });
  assert.equal(validMinimal.valid, true);
});

test('orientation reference code matches expected RN-YYYY-XXXXX pattern', () => {
  const ref = generateOrientationReference(2026);
  assert.match(ref, /^RN-2026-[A-Z0-9]{5}$/);
});

test('closed orientation cannot be reopened unless super_admin', () => {
  assert.equal(canTransitionOrientationStatus('Clôturée', 'En cours d\'examen', false), false);
  assert.equal(canTransitionOrientationStatus('Clôturée', 'En cours d\'examen', true), true);
  assert.equal(canTransitionOrientationStatus('Nouvelle demande', 'Orientation proposée', false), true);
});

test('mobilization validation rejects invalid email or missing consent', () => {
  const res = validateMobilizationInput({
    submissionType: 'benevole',
    fullNameOrOrg: 'Cheikh Fall',
    email: 'invalid-email',
    skillsOrDomain: 'Écoute',
    availabilityOrProposal: 'Samedi matin',
    consentAccepted: false,
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.email);
  assert.ok(res.errors.consentAccepted);
});

test('dashboard metrics and financial aggregation calculate real totals', () => {
  const metrics = computeDashboardMetrics({
    members: [
      { id: '1', fullName: 'A', email: 'a@x.sn', category: 'Membre fondateur', poleId: 'p1', status: 'Actif', membershipPaid: true, joinedAt: '2026-01-01' },
      { id: '2', fullName: 'B', email: 'b@x.sn', category: 'Bénévole', poleId: 'p2', status: 'Actif', membershipPaid: false, joinedAt: '2026-02-01' },
    ],
    orientations: [
      { id: 'o1', referenceCode: 'RN-2026-ABCDE', contactChannel: 'Email', aidType: 'Écoute et soutien moral', contactPreference: 'Indifférent', consentAccepted: true, status: 'Nouvelle demande' },
      { id: 'o2', referenceCode: 'RN-2026-FGHIJ', contactChannel: 'Téléphone', aidType: 'Orientation sociale', contactPreference: 'Indifférent', consentAccepted: true, status: 'Clôturée' },
    ],
    projects: [
      { id: 'pr1', title: 'P1', objectives: 'O1', poleId: 'p1', leadName: 'L1', startDate: '2026-01-01', dueDate: '2026-06-01', status: 'En cours', progress: 50 },
      { id: 'pr2', title: 'P2', objectives: 'O2', poleId: 'p2', leadName: 'L2', startDate: '2026-01-01', dueDate: '2026-03-01', status: 'Terminé', progress: 100 },
    ],
    partnerships: [
      { id: 'pa1', organization: 'O1', domain: 'D1', contactName: 'C1', status: 'Partenaire confirmé' },
      { id: 'pa2', organization: 'O2', domain: 'D2', contactName: 'C2', status: 'Prospect' },
    ],
    surveys: [
      { id: 's1', title: 'S1', thematic: 'T1', description: 'D1', status: 'Active', peopleSensitized: 240, participantsCount: 65 },
    ],
    financialEntries: [
      { id: 'f1', entryType: 'Recette', category: 'Don', amountXof: 500000, date: '2026-03-10', description: 'Don', recordedBy: 'T' },
      { id: 'f2', entryType: 'Dépense', category: 'Activité terrain', amountXof: 125000, date: '2026-03-15', description: 'Atelier', recordedBy: 'T' },
    ],
  });

  assert.equal(metrics.totalMembers, 1);
  assert.equal(metrics.totalVolunteers, 1);
  assert.equal(metrics.totalOrientations, 2);
  assert.equal(metrics.pendingOrientations, 1);
  assert.equal(metrics.activeProjects, 1);
  assert.equal(metrics.completedActivities, 1);
  assert.equal(metrics.confirmedPartners, 1);
  assert.equal(metrics.totalPeopleSensitized, 240);
  assert.equal(metrics.availableBalanceXof, 375000);

  const byMonth = aggregateFinancialByMonth([
    { id: 'f1', entryType: 'Recette', category: 'Don', amountXof: 500000, date: '2026-03-10', description: 'Don', recordedBy: 'T' },
    { id: 'f2', entryType: 'Dépense', category: 'Activité terrain', amountXof: 125000, date: '2026-03-15', description: 'Atelier', recordedBy: 'T' },
  ]);
  assert.deepEqual(byMonth, [{ month: '2026-03', recettes: 500000, depenses: 125000 }]);
  assert.match(formatXof(375000), /375.*FCFA/);
});
