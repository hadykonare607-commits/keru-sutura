import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_EVENTS,
  INITIAL_FINANCIAL_ENTRIES,
  INITIAL_MEETINGS,
  INITIAL_MEMBERS,
  INITIAL_PARTNERSHIPS,
  INITIAL_POLES,
  INITIAL_PROJECTS,
  INITIAL_RESOURCES,
  INITIAL_STRUCTURES,
  INITIAL_SURVEYS,
} from '../data/initialCatalog';
import { getPermissionsForUser } from '../domain/permissions';
import type {
  AssociationMember,
  AssociationProject,
  AuditLog,
  DirectoryStructure,
  FinancialEntry,
  MeetingRecord,
  MobilizationSubmission,
  ObservatoryResponse,
  ObservatorySurvey,
  OperationalPole,
  OrientationRequest,
  OrientationStatus,
  PartnershipRecord,
  PublicEvent,
  ResourceArticle,
  UserAccount,
} from '../domain/types';
import { generateOrientationReference } from '../domain/validators';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

// ---------------------------------------------------------------------------
// Auth & User RBAC Profile Sync
// ---------------------------------------------------------------------------
export async function syncCurrentUserProfile(
  uid: string,
  email: string,
  displayName: string,
): Promise<UserAccount> {
  const userRef = doc(db, 'users', uid);
  try {
    const snap = await getDoc(userRef);
    const isBootstrapAdmin = email.toLowerCase() === 'hadykonare607@gmail.com';
    if (snap.exists()) {
      const existing = snap.data() as UserAccount;
      await updateDoc(userRef, {
        displayName: displayName || existing.displayName || email,
        lastLoginAt: serverTimestamp(),
      });
      return { ...existing, id: snap.id };
    }

    const newProfile: UserAccount = {
      uid,
      email,
      displayName: displayName || email.split('@')[0] || 'Membre',
      role: isBootstrapAdmin ? 'super_admin' : 'benevole',
      poleId: isBootstrapAdmin ? 'pole-accompagnement' : '',
      canViewConfidential: isBootstrapAdmin,
      active: isBootstrapAdmin,
    };

    await setDoc(userRef, {
      ...newProfile,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });
    return { ...newProfile, id: uid };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function logAdminAction(
  user: UserAccount,
  action: string,
  targetCollection: string,
  summary: string,
  targetId?: string,
): Promise<void> {
  const id = makeSafeId('log');
  try {
    await setDoc(doc(db, 'audit_logs', id), {
      actorUid: user.uid,
      actorEmail: user.email,
      actorRole: user.role,
      action: action.slice(0, 120),
      targetCollection: targetCollection.slice(0, 80),
      ...(targetId ? { targetId: targetId.slice(0, 128) } : {}),
      summary: summary.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Audit log write skipped:', error);
  }
}

// ---------------------------------------------------------------------------
// Public Reads (Strictly filtered to published / validated documents)
// ---------------------------------------------------------------------------
export async function fetchPublicCatalog(): Promise<{
  resources: ResourceArticle[];
  structures: DirectoryStructure[];
  events: PublicEvent[];
  surveys: ObservatorySurvey[];
}> {
  const [resSnap, strSnap, evtSnap, survSnap] = await Promise.all([
    getDocs(query(collection(db, 'resources'), where('status', '==', 'publié'), limit(30))).catch(
      () => null,
    ),
    getDocs(
      query(collection(db, 'directory_structures'), where('validated', '==', true), limit(50)),
    ).catch(() => null),
    getDocs(query(collection(db, 'events'), where('isPublic', '==', true), limit(30))).catch(
      () => null,
    ),
    getDocs(
      query(collection(db, 'observatory_surveys'), where('status', '==', 'Active'), limit(20)),
    ).catch(() => null),
  ]);

  const resources =
    resSnap && !resSnap.empty
      ? resSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ResourceArticle, 'id'>) }))
      : INITIAL_RESOURCES;

  const structures =
    strSnap && !strSnap.empty
      ? strSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DirectoryStructure, 'id'>) }))
      : INITIAL_STRUCTURES;

  const events =
    evtSnap && !evtSnap.empty
      ? evtSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PublicEvent, 'id'>) }))
      : INITIAL_EVENTS;

  const surveys =
    survSnap && !survSnap.empty
      ? survSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ObservatorySurvey, 'id'>) }))
      : INITIAL_SURVEYS;

  return { resources, structures, events, surveys };
}

// ---------------------------------------------------------------------------
// Public Submissions (Direct Firestore persistence)
// ---------------------------------------------------------------------------
export async function submitOrientationRequest(input: {
  pseudonym?: string;
  contactChannel: OrientationRequest['contactChannel'];
  contactValue?: string;
  aidType: OrientationRequest['aidType'];
  contactPreference: OrientationRequest['contactPreference'];
  shortNote?: string;
  consentAccepted: boolean;
}): Promise<{ id: string; referenceCode: string }> {
  const id = makeSafeId('ori');
  const referenceCode = generateOrientationReference();
  try {
    await setDoc(doc(db, 'orientation_requests', id), {
      referenceCode,
      pseudonym: (input.pseudonym ?? '').trim().slice(0, 80),
      contactChannel: input.contactChannel,
      contactValue: (input.contactValue ?? '').trim().slice(0, 120),
      aidType: input.aidType,
      contactPreference: input.contactPreference,
      shortNote: (input.shortNote ?? '').trim().slice(0, 500),
      consentAccepted: true,
      status: 'Nouvelle demande',
      proposedOrientation: '',
      assignedToName: '',
      createdAt: serverTimestamp(),
    });
    return { id, referenceCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orientation_requests/${id}`);
  }
}

export async function submitMobilizationForm(input: {
  submissionType: 'benevole' | 'partenaire';
  fullNameOrOrg: string;
  email: string;
  phone?: string;
  skillsOrDomain: string;
  availabilityOrProposal: string;
  poleInterest?: string;
  consentAccepted: boolean;
}): Promise<string> {
  const id = makeSafeId('mob');
  try {
    await setDoc(doc(db, 'mobilization_submissions', id), {
      submissionType: input.submissionType,
      fullNameOrOrg: input.fullNameOrOrg.trim().slice(0, 140),
      email: input.email.trim().slice(0, 140),
      phone: (input.phone ?? '').trim().slice(0, 40),
      skillsOrDomain: input.skillsOrDomain.trim().slice(0, 300),
      availabilityOrProposal: input.availabilityOrProposal.trim().slice(0, 600),
      poleInterest: (input.poleInterest ?? '').trim().slice(0, 100),
      status: 'Nouveau',
      consentAccepted: true,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `mobilization_submissions/${id}`);
  }
}

export async function submitAnonymousObservatoryResponse(input: {
  surveyId: string;
  thematic: string;
  region: string;
  ageGroup?: string;
  violenceCategory: string;
  needType: string;
}): Promise<string> {
  const id = makeSafeId('obs');
  try {
    await setDoc(doc(db, 'observatory_responses', id), {
      surveyId: input.surveyId,
      thematic: input.thematic.trim().slice(0, 120),
      region: input.region.trim().slice(0, 80),
      ageGroup: (input.ageGroup ?? 'Non précisé').trim().slice(0, 40),
      violenceCategory: input.violenceCategory.trim().slice(0, 100),
      needType: input.needType.trim().slice(0, 100),
      submittedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `observatory_responses/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Back-Office Data Fetching (Strictly permission-aware!)
// ---------------------------------------------------------------------------
export interface BackofficeDataBundle {
  members: AssociationMember[];
  poles: OperationalPole[];
  projects: AssociationProject[];
  meetings: MeetingRecord[];
  partnerships: PartnershipRecord[];
  financialEntries: FinancialEntry[];
  orientations: OrientationRequest[];
  mobilizations: MobilizationSubmission[];
  resources: ResourceArticle[];
  structures: DirectoryStructure[];
  events: PublicEvent[];
  surveys: ObservatorySurvey[];
  observatoryResponses: ObservatoryResponse[];
  users: UserAccount[];
  auditLogs: AuditLog[];
}

export async function fetchBackofficeBundle(user: UserAccount): Promise<BackofficeDataBundle> {
  const perms = getPermissionsForUser(user);
  if (!perms.canAccessBackoffice) {
    throw new Error('Compte en attente de validation par le Bureau exécutif.');
  }

  const safeList = async <T>(
    colName: string,
    allowed: boolean,
    maxRows = 100,
    orderField?: string,
  ): Promise<T[]> => {
    if (!allowed) return [];
    try {
      const q = orderField
        ? query(collection(db, colName), orderBy(orderField, 'desc'), limit(maxRows))
        : query(collection(db, colName), limit(maxRows));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, colName);
    }
  };

  const [
    members,
    poles,
    projects,
    meetings,
    partnerships,
    financialEntries,
    orientations,
    mobilizations,
    resources,
    structures,
    events,
    surveys,
    observatoryResponses,
    users,
    auditLogs,
  ] = await Promise.all([
    safeList<AssociationMember>('members', true),
    safeList<OperationalPole>('poles', true),
    safeList<AssociationProject>('projects', true),
    safeList<MeetingRecord>('meetings', true),
    safeList<PartnershipRecord>('partnerships', true),
    safeList<FinancialEntry>('financial_entries', perms.canViewFinances, 100, 'createdAt'),
    safeList<OrientationRequest>(
      'orientation_requests',
      perms.canViewConfidentialOrientations,
      100,
      'createdAt',
    ),
    safeList<MobilizationSubmission>(
      'mobilization_submissions',
      perms.canManagePoles || perms.canManageMembers,
      50,
      'createdAt',
    ),
    safeList<ResourceArticle>('resources', true),
    safeList<DirectoryStructure>('directory_structures', true),
    safeList<PublicEvent>('events', true),
    safeList<ObservatorySurvey>('observatory_surveys', true),
    safeList<ObservatoryResponse>('observatory_responses', true, 200, 'submittedAt'),
    safeList<UserAccount>('users', perms.canManageUsersAndAudit),
    safeList<AuditLog>('audit_logs', perms.canManageUsersAndAudit, 50, 'createdAt'),
  ]);

  return {
    members,
    poles,
    projects,
    meetings,
    partnerships,
    financialEntries,
    orientations,
    mobilizations,
    resources,
    structures,
    events,
    surveys,
    observatoryResponses,
    users,
    auditLogs,
  };
}

// ---------------------------------------------------------------------------
// Explicit One-Click Seeding of Institutional Reference Data (Admin Only)
// ---------------------------------------------------------------------------
export async function seedInstitutionalCatalog(user: UserAccount): Promise<number> {
  const batch = writeBatch(db);
  let count = 0;

  for (const pole of INITIAL_POLES) {
    batch.set(doc(db, 'poles', pole.id), {
      code: pole.code,
      name: pole.name,
      description: pole.description,
      leadName: pole.leadName,
      missions: pole.missions ?? [],
      objectives: pole.objectives ?? [],
      programSummary: pole.programSummary ?? '',
      achievementsLog: pole.achievementsLog ?? '',
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const str of INITIAL_STRUCTURES) {
    batch.set(doc(db, 'directory_structures', str.id), {
      name: str.name,
      presentation: str.presentation,
      domain: str.domain,
      type: str.type,
      city: str.city,
      address: str.address ?? '',
      phone: str.phone,
      email: str.email ?? '',
      accessConditions: str.accessConditions ?? '',
      isEmergency: str.isEmergency,
      isOfficialPartner: str.isOfficialPartner,
      validated: str.validated,
      lastVerifiedAt: str.lastVerifiedAt,
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const res of INITIAL_RESOURCES) {
    batch.set(doc(db, 'resources', res.id), {
      title: res.title,
      category: res.category,
      summary: res.summary,
      content: res.content,
      author: res.author,
      publishedDate: res.publishedDate,
      status: res.status,
      downloadLabel: res.downloadLabel ?? '',
      language: res.language,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const evt of INITIAL_EVENTS) {
    batch.set(doc(db, 'events', evt.id), {
      title: evt.title,
      description: evt.description,
      eventType: evt.eventType,
      date: evt.date,
      time: evt.time,
      location: evt.location,
      poleId: evt.poleId ?? '',
      isPublic: evt.isPublic,
      participantsCount: evt.participantsCount ?? 0,
      createdAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const mem of INITIAL_MEMBERS) {
    batch.set(doc(db, 'members', mem.id), {
      fullName: mem.fullName,
      email: mem.email,
      phone: mem.phone ?? '',
      category: mem.category,
      roleTitle: mem.roleTitle ?? '',
      poleId: mem.poleId,
      skills: mem.skills ?? [],
      status: mem.status,
      membershipPaid: mem.membershipPaid,
      joinedAt: mem.joinedAt,
      historyNote: mem.historyNote ?? '',
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const proj of INITIAL_PROJECTS) {
    batch.set(doc(db, 'projects', proj.id), {
      title: proj.title,
      objectives: proj.objectives,
      poleId: proj.poleId,
      leadName: proj.leadName,
      assignedMembersCount: proj.assignedMembersCount ?? 0,
      startDate: proj.startDate,
      dueDate: proj.dueDate,
      status: proj.status,
      progress: proj.progress,
      resourcesNeeded: proj.resourcesNeeded ?? '',
      reportSummary: proj.reportSummary ?? '',
      evaluationResult: proj.evaluationResult ?? '',
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const meet of INITIAL_MEETINGS) {
    batch.set(doc(db, 'meetings', meet.id), {
      title: meet.title,
      meetingType: meet.meetingType,
      date: meet.date,
      time: meet.time,
      location: meet.location,
      agenda: meet.agenda,
      participants: meet.participants ?? [],
      minutesPV: meet.minutesPV ?? '',
      decisions: meet.decisions ?? '',
      actionItems: meet.actionItems ?? '',
      status: meet.status,
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const part of INITIAL_PARTNERSHIPS) {
    batch.set(doc(db, 'partnerships', part.id), {
      organization: part.organization,
      domain: part.domain,
      contactName: part.contactName,
      contactEmail: part.contactEmail ?? '',
      contactPhone: part.contactPhone ?? '',
      status: part.status,
      conventionRef: part.conventionRef ?? '',
      lastExchangeNote: part.lastExchangeNote ?? '',
      collaborationHistory: part.collaborationHistory ?? '',
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const fin of INITIAL_FINANCIAL_ENTRIES) {
    batch.set(doc(db, 'financial_entries', fin.id), {
      entryType: fin.entryType,
      category: fin.category,
      amountXof: fin.amountXof,
      date: fin.date,
      projectTitle: fin.projectTitle ?? '',
      description: fin.description,
      receiptRef: fin.receiptRef ?? '',
      recordedBy: fin.recordedBy,
      createdAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const surv of INITIAL_SURVEYS) {
    batch.set(doc(db, 'observatory_surveys', surv.id), {
      title: surv.title,
      thematic: surv.thematic,
      description: surv.description,
      status: surv.status,
      peopleSensitized: surv.peopleSensitized,
      participantsCount: surv.participantsCount,
      questions: surv.questions ?? [],
      createdAt: serverTimestamp(),
    });
    count += 1;
  }

  try {
    await batch.commit();
    await logAdminAction(
      user,
      'INITIALISATION_REFERENTIEL',
      'system',
      `Initialisation de ${count} fiches de référence dans Firestore.`,
    );
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

// ---------------------------------------------------------------------------
// Back-Office CRUD Mutations
// ---------------------------------------------------------------------------
export async function updateOrientationCase(
  user: UserAccount,
  id: string,
  updates: { status: OrientationStatus; proposedOrientation: string; assignedToName: string },
): Promise<void> {
  try {
    await updateDoc(doc(db, 'orientation_requests', id), {
      status: updates.status,
      proposedOrientation: updates.proposedOrientation.trim().slice(0, 400),
      assignedToName: updates.assignedToName.trim().slice(0, 100),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction(
      user,
      'TRAITEMENT_ORIENTATION',
      'orientation_requests',
      `Mise à jour du dossier vers statut « ${updates.status} ».`,
      id,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orientation_requests/${id}`);
  }
}

export async function saveMemberRecord(
  user: UserAccount,
  member: Omit<AssociationMember, 'id'> & { id?: string },
): Promise<void> {
  const id = member.id || makeSafeId('mem');
  try {
    await setDoc(
      doc(db, 'members', id),
      {
        fullName: member.fullName.trim().slice(0, 120),
        email: member.email.trim().slice(0, 140),
        phone: (member.phone ?? '').trim().slice(0, 40),
        category: member.category,
        roleTitle: (member.roleTitle ?? '').trim().slice(0, 100),
        poleId: member.poleId,
        skills: (member.skills ?? []).slice(0, 10),
        status: member.status,
        membershipPaid: member.membershipPaid,
        joinedAt: member.joinedAt,
        historyNote: (member.historyNote ?? '').trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await logAdminAction(user, 'GESTION_MEMBRE', 'members', `Membre enregistré : ${member.fullName}`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `members/${id}`);
  }
}

export async function updatePoleProgram(
  user: UserAccount,
  poleId: string,
  programSummary: string,
  achievementsLog: string,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'poles', poleId), {
      programSummary: programSummary.trim().slice(0, 800),
      achievementsLog: achievementsLog.trim().slice(0, 800),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction(user, 'MAJ_POLE', 'poles', `Mise à jour du programme du pôle ${poleId}`, poleId);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `poles/${poleId}`);
  }
}

export async function saveProjectRecord(
  user: UserAccount,
  project: Omit<AssociationProject, 'id'> & { id?: string },
): Promise<void> {
  const id = project.id || makeSafeId('proj');
  try {
    await setDoc(
      doc(db, 'projects', id),
      {
        title: project.title.trim().slice(0, 160),
        objectives: project.objectives.trim().slice(0, 600),
        poleId: project.poleId,
        leadName: project.leadName.trim().slice(0, 120),
        assignedMembersCount: Number(project.assignedMembersCount ?? 0),
        startDate: project.startDate,
        dueDate: project.dueDate,
        status: project.status,
        progress: Math.min(100, Math.max(0, Number(project.progress))),
        resourcesNeeded: (project.resourcesNeeded ?? '').trim().slice(0, 400),
        reportSummary: (project.reportSummary ?? '').trim().slice(0, 800),
        evaluationResult: (project.evaluationResult ?? '').trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await logAdminAction(user, 'GESTION_PROJET', 'projects', `Projet enregistré : ${project.title}`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `projects/${id}`);
  }
}

export async function saveMeetingRecord(
  user: UserAccount,
  meeting: Omit<MeetingRecord, 'id'> & { id?: string },
): Promise<void> {
  const id = meeting.id || makeSafeId('meet');
  try {
    await setDoc(
      doc(db, 'meetings', id),
      {
        title: meeting.title.trim().slice(0, 160),
        meetingType: meeting.meetingType,
        date: meeting.date,
        time: meeting.time,
        location: meeting.location.trim().slice(0, 140),
        agenda: meeting.agenda.trim().slice(0, 1000),
        participants: (meeting.participants ?? []).slice(0, 25),
        minutesPV: (meeting.minutesPV ?? '').trim().slice(0, 3000),
        decisions: (meeting.decisions ?? '').trim().slice(0, 1000),
        actionItems: (meeting.actionItems ?? '').trim().slice(0, 1000),
        status: meeting.status,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await logAdminAction(user, 'GESTION_REUNION_PV', 'meetings', `Réunion / PV enregistré : ${meeting.title}`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `meetings/${id}`);
  }
}

export async function savePartnershipRecord(
  user: UserAccount,
  partner: Omit<PartnershipRecord, 'id'> & { id?: string },
): Promise<void> {
  const id = partner.id || makeSafeId('part');
  try {
    await setDoc(
      doc(db, 'partnerships', id),
      {
        organization: partner.organization.trim().slice(0, 160),
        domain: partner.domain.trim().slice(0, 140),
        contactName: partner.contactName.trim().slice(0, 120),
        contactEmail: (partner.contactEmail ?? '').trim().slice(0, 140),
        contactPhone: (partner.contactPhone ?? '').trim().slice(0, 40),
        status: partner.status,
        conventionRef: (partner.conventionRef ?? '').trim().slice(0, 120),
        lastExchangeNote: (partner.lastExchangeNote ?? '').trim().slice(0, 600),
        collaborationHistory: (partner.collaborationHistory ?? '').trim().slice(0, 1000),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await logAdminAction(
      user,
      'GESTION_PARTENARIAT',
      'partnerships',
      `Partenaire enregistré : ${partner.organization} (${partner.status})`,
      id,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `partnerships/${id}`);
  }
}

export async function saveFinancialEntry(
  user: UserAccount,
  entry: Omit<FinancialEntry, 'id' | 'recordedBy'>,
): Promise<void> {
  const id = makeSafeId('fin');
  try {
    await setDoc(doc(db, 'financial_entries', id), {
      entryType: entry.entryType,
      category: entry.category,
      amountXof: Number(entry.amountXof),
      date: entry.date,
      projectTitle: (entry.projectTitle ?? '').trim().slice(0, 160),
      description: entry.description.trim().slice(0, 400),
      receiptRef: (entry.receiptRef ?? '').trim().slice(0, 120),
      recordedBy: user.displayName || user.email,
      createdAt: serverTimestamp(),
    });
    await logAdminAction(
      user,
      'ECRITURE_FINANCIERE',
      'financial_entries',
      `${entry.entryType} (${entry.category}) : ${entry.amountXof} FCFA`,
      id,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `financial_entries/${id}`);
  }
}

export async function saveResourceArticle(
  user: UserAccount,
  article: Omit<ResourceArticle, 'id'> & { id?: string },
): Promise<void> {
  const id = article.id || makeSafeId('res');
  try {
    const isNew = !article.id;
    if (isNew) {
      await setDoc(doc(db, 'resources', id), {
        title: article.title.trim().slice(0, 180),
        category: article.category,
        summary: article.summary.trim().slice(0, 400),
        content: article.content.trim().slice(0, 8000),
        author: article.author.trim().slice(0, 120),
        publishedDate: article.publishedDate,
        status: article.status,
        downloadLabel: (article.downloadLabel ?? '').trim().slice(0, 120),
        language: article.language,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'resources', id), {
        title: article.title.trim().slice(0, 180),
        category: article.category,
        summary: article.summary.trim().slice(0, 400),
        content: article.content.trim().slice(0, 8000),
        author: article.author.trim().slice(0, 120),
        publishedDate: article.publishedDate,
        status: article.status,
        downloadLabel: (article.downloadLabel ?? '').trim().slice(0, 120),
        language: article.language,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAction(user, 'GESTION_RESSOURCE', 'resources', `Ressource : ${article.title}`, id);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `resources/${id}`);
  }
}

export async function saveDirectoryStructure(
  user: UserAccount,
  structure: Omit<DirectoryStructure, 'id'> & { id?: string },
): Promise<void> {
  const id = structure.id || makeSafeId('str');
  try {
    await setDoc(
      doc(db, 'directory_structures', id),
      {
        name: structure.name.trim().slice(0, 160),
        presentation: structure.presentation.trim().slice(0, 600),
        domain: structure.domain.trim().slice(0, 120),
        type: structure.type,
        city: structure.city.trim().slice(0, 80),
        address: (structure.address ?? '').trim().slice(0, 200),
        phone: structure.phone.trim().slice(0, 60),
        email: (structure.email ?? '').trim().slice(0, 120),
        accessConditions: (structure.accessConditions ?? '').trim().slice(0, 250),
        isEmergency: structure.isEmergency,
        isOfficialPartner: structure.isOfficialPartner && structure.validated,
        validated: structure.validated,
        lastVerifiedAt: structure.lastVerifiedAt,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await logAdminAction(
      user,
      'MAJ_ANNUAIRE',
      'directory_structures',
      `Structure actualisée : ${structure.name}`,
      id,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `directory_structures/${id}`);
  }
}

export async function saveObservatorySurvey(
  user: UserAccount,
  survey: Omit<ObservatorySurvey, 'id'> & { id?: string },
): Promise<void> {
  const id = survey.id || makeSafeId('surv');
  try {
    await setDoc(
      doc(db, 'observatory_surveys', id),
      {
        title: survey.title.trim().slice(0, 180),
        thematic: survey.thematic.trim().slice(0, 120),
        description: survey.description.trim().slice(0, 500),
        status: survey.status,
        peopleSensitized: Number(survey.peopleSensitized),
        participantsCount: Number(survey.participantsCount),
        questions: (survey.questions ?? []).slice(0, 10),
        ...(survey.id ? {} : { createdAt: serverTimestamp() }),
      },
      { merge: true },
    );
    await logAdminAction(
      user,
      'GESTION_OBSERVATOIRE',
      'observatory_surveys',
      `Questionnaire observatoire : ${survey.title}`,
      id,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `observatory_surveys/${id}`);
  }
}

export async function updateUserPermissions(
  admin: UserAccount,
  targetUid: string,
  updates: Pick<UserAccount, 'role' | 'poleId' | 'canViewConfidential' | 'active'>,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role: updates.role,
      poleId: updates.poleId ?? '',
      canViewConfidential: Boolean(updates.canViewConfidential),
      active: updates.active,
    });
    await logAdminAction(
      admin,
      'MAJ_DROITS_UTILISATEUR',
      'users',
      `Droits modifiés pour ${targetUid} -> rôle ${updates.role}, actif=${updates.active}`,
      targetUid,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function updateMobilizationStatus(
  user: UserAccount,
  id: string,
  status: MobilizationSubmission['status'],
): Promise<void> {
  try {
    await updateDoc(doc(db, 'mobilization_submissions', id), { status });
    await logAdminAction(
      user,
      'TRAITEMENT_MOBILISATION',
      'mobilization_submissions',
      `Candidature/demande passée au statut ${status}`,
      id,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `mobilization_submissions/${id}`);
  }
}

export function getCurrentAuthEmail(): string | null {
  return auth.currentUser?.email ?? null;
}
