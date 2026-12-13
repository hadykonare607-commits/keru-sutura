import type {
  AssociationMember,
  AssociationProject,
  DirectoryStructure,
  FinancialEntry,
  ObservatoryResponse,
  ObservatorySurvey,
  OrientationRequest,
  PartnershipRecord,
} from './types';

export interface DashboardMetrics {
  totalMembers: number;
  totalVolunteers: number;
  totalOrientations: number;
  pendingOrientations: number;
  completedActivities: number;
  activeProjects: number;
  confirmedPartners: number;
  totalPeopleSensitized: number;
  totalReceiptsXof: number;
  totalExpensesXof: number;
  availableBalanceXof: number;
}

export function computeDashboardMetrics(params: {
  members: AssociationMember[];
  orientations: OrientationRequest[];
  projects: AssociationProject[];
  partnerships: PartnershipRecord[];
  surveys: ObservatorySurvey[];
  financialEntries: FinancialEntry[];
}): DashboardMetrics {
  const { members, orientations, projects, partnerships, surveys, financialEntries } = params;

  const activeMembers = members.filter((m) => m.status === 'Actif');
  const totalVolunteers = members.filter((m) => m.category === 'Bénévole').length;
  const totalMembers = activeMembers.filter((m) => m.category !== 'Bénévole').length;

  const pendingOrientations = orientations.filter((o) => o.status !== 'Clôturée').length;
  const completedActivities = projects.filter((p) => p.status === 'Terminé').length;
  const activeProjects = projects.filter((p) => p.status === 'En cours' || p.status === 'Planifié').length;
  const confirmedPartners = partnerships.filter((p) => p.status === 'Partenaire confirmé').length;

  const totalPeopleSensitized = surveys.reduce((acc, s) => acc + (s.peopleSensitized || 0), 0);

  let totalReceiptsXof = 0;
  let totalExpensesXof = 0;
  for (const entry of financialEntries) {
    if (entry.entryType === 'Recette') {
      totalReceiptsXof += entry.amountXof;
    } else if (entry.entryType === 'Dépense') {
      totalExpensesXof += entry.amountXof;
    }
  }

  return {
    totalMembers,
    totalVolunteers,
    totalOrientations: orientations.length,
    pendingOrientations,
    completedActivities,
    activeProjects,
    confirmedPartners,
    totalPeopleSensitized,
    totalReceiptsXof,
    totalExpensesXof,
    availableBalanceXof: totalReceiptsXof - totalExpensesXof,
  };
}

export interface MonthlyFinancialPoint {
  month: string;
  recettes: number;
  depenses: number;
}

export function aggregateFinancialByMonth(entries: FinancialEntry[]): MonthlyFinancialPoint[] {
  const map = new Map<string, { recettes: number; depenses: number }>();

  for (const entry of entries) {
    const monthKey = entry.date ? entry.date.slice(0, 7) : 'Inconnu';
    const current = map.get(monthKey) ?? { recettes: 0, depenses: 0 };
    if (entry.entryType === 'Recette') {
      current.recettes += entry.amountXof;
    } else {
      current.depenses += entry.amountXof;
    }
    map.set(monthKey, current);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, totals]) => ({
      month,
      recettes: totals.recettes,
      depenses: totals.depenses,
    }));
}

export function aggregateObservatoryStats(params: {
  responses: ObservatoryResponse[];
  surveys: ObservatorySurvey[];
  structures: DirectoryStructure[];
}) {
  const { responses, surveys, structures } = params;

  const byViolenceCategory: Record<string, number> = {};
  const byRegion: Record<string, number> = {};
  const byNeedType: Record<string, number> = {};

  for (const resp of responses) {
    byViolenceCategory[resp.violenceCategory] =
      (byViolenceCategory[resp.violenceCategory] ?? 0) + 1;
    byRegion[resp.region] = (byRegion[resp.region] ?? 0) + 1;
    byNeedType[resp.needType] = (byNeedType[resp.needType] ?? 0) + 1;
  }

  return {
    totalSurveys: surveys.length,
    totalResponses: responses.length,
    totalSensitized: surveys.reduce((sum, s) => sum + (s.peopleSensitized || 0), 0),
    totalParticipants: surveys.reduce((sum, s) => sum + (s.participantsCount || 0), 0),
    validatedStructuresCount: structures.filter((s) => s.validated).length,
    violenceChartData: Object.entries(byViolenceCategory).map(([name, count]) => ({
      name,
      count,
    })),
    regionChartData: Object.entries(byRegion).map(([name, count]) => ({
      name,
      count,
    })),
    needChartData: Object.entries(byNeedType).map(([name, count]) => ({
      name,
      count,
    })),
  };
}

export function formatXof(amount: number): string {
  return `${new Intl.NumberFormat('fr-FR').format(Math.round(amount))} FCFA`;
}
