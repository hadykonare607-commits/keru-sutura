import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  aggregateFinancialByMonth,
  computeDashboardMetrics,
  formatXof,
} from '../../domain/analytics';
import { getPermissionsForUser } from '../../domain/permissions';
import type { UserAccount } from '../../domain/types';
import type { BackofficeDataBundle } from '../../services/dataService';

interface DashboardModuleProps {
  user: UserAccount;
  data: BackofficeDataBundle;
  onOpenModule: (mod: string) => void;
}

const CHART_COLORS = ['#0D6E66', '#C58B2A', '#3B82F6', '#64748B', '#94A3B8', '#CBD5E1'];

export function DashboardModule({ user, data, onOpenModule }: DashboardModuleProps) {
  const perms = getPermissionsForUser(user);
  const metrics = computeDashboardMetrics({
    members: data.members,
    orientations: data.orientations,
    projects: data.projects,
    partnerships: data.partnerships,
    surveys: data.surveys,
    financialEntries: data.financialEntries,
  });

  const projectStatusCounts = data.projects.reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] ?? 0) + 1;
    return acc;
  }, {});
  const projectChartData = Object.entries(projectStatusCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const financialSeries = perms.canViewFinances
    ? aggregateFinancialByMonth(data.financialEntries)
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0A2246] dark:text-white">
            Tableau de bord général
          </h1>
          <p className="text-sm text-stone-600 dark:text-slate-300 mt-1">
            Indicateurs issus exclusivement des données enregistrées dans la plateforme.
          </p>
        </div>
      </div>

      {/* Real-data KPI grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-1">
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">Membres actifs</p>
          <p className="text-2xl font-semibold text-[#0A2246] dark:text-white tabular-nums">
            {metrics.totalMembers}
          </p>
          <p className="text-xs text-stone-500 dark:text-slate-400 tabular-nums">
            + {metrics.totalVolunteers} bénévole(s)
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-1">
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">Projets & activités</p>
          <p className="text-2xl font-semibold text-[#0A2246] dark:text-white tabular-nums">
            {metrics.activeProjects} en cours
          </p>
          <p className="text-xs text-stone-500 dark:text-slate-400 tabular-nums">
            {metrics.completedActivities} activité(s) terminée(s)
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-1">
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">Partenaires confirmés</p>
          <p className="text-2xl font-semibold text-[#0D6E66] dark:text-teal-300 tabular-nums">
            {metrics.confirmedPartners}
          </p>
          <p className="text-xs text-stone-500 dark:text-slate-400 tabular-nums">
            Sur {data.partnerships.length} relation(s) suivie(s)
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-1">
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">Personnes sensibilisées</p>
          <p className="text-2xl font-semibold text-[#0A2246] dark:text-white tabular-nums">
            {metrics.totalPeopleSensitized}
          </p>
          <p className="text-xs text-stone-500 dark:text-slate-400 tabular-nums">
            {data.surveys.length} campagne(s) / étude(s)
          </p>
        </div>

        {perms.canViewConfidentialOrientations && (
          <button
            type="button"
            onClick={() => onOpenModule('orientations')}
            className="text-left glass-card hover:border-[#0D6E66] rounded-2xl p-5 space-y-1 transition-colors"
          >
            <p className="text-xs font-medium text-[#0D6E66] dark:text-teal-300">
              Demandes d’orientation (Confidentiel)
            </p>
            <p className="text-2xl font-semibold text-stone-900 dark:text-white tabular-nums">
              {metrics.totalOrientations}
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-300 tabular-nums">
              {metrics.pendingOrientations} en attente / suivi
            </p>
          </button>
        )}

        {perms.canViewFinances && (
          <button
            type="button"
            onClick={() => onOpenModule('finances')}
            className="text-left glass-card hover:border-[#0A2246] dark:hover:border-teal-400 rounded-2xl p-5 space-y-1 transition-colors sm:col-span-2 lg:col-span-3"
          >
            <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
              Situation financière disponible
            </p>
            <p className="text-2xl font-semibold text-[#0A2246] dark:text-white tabular-nums">
              {formatXof(metrics.availableBalanceXof)}
            </p>
            <p className="text-xs text-stone-500 dark:text-slate-400 tabular-nums">
              Recettes : {formatXof(metrics.totalReceiptsXof)} · Dépenses :{' '}
              {formatXof(metrics.totalExpensesXof)}
            </p>
          </button>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#0A2246] dark:text-white">
            Répartition des projets par statut
          </h2>
          {projectChartData.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-slate-400 py-10 text-center">
              Aucun projet enregistré dans la base pour le moment.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={projectChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label
                  >
                    {projectChartData.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {perms.canViewFinances ? (
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0A2246] dark:text-white">
              Flux financiers mensuels (FCFA)
            </h2>
            {financialSeries.length === 0 ? (
              <p className="text-sm text-stone-500 dark:text-slate-400 py-10 text-center">
                Aucune écriture financière enregistrée.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={financialSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.25} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94A3B8' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
                    <Tooltip />
                    <Bar dataKey="recettes" name="Recettes" fill="#0D6E66" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="depenses" name="Dépenses" fill="#C58B2A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0A2246] dark:text-white">
              Activité des 6 pôles opérationnels
            </h2>
            <div className="divide-y divide-stone-200/70 dark:divide-white/10">
              {data.poles.map((pole) => (
                <div key={pole.id} className="py-2.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-stone-800 dark:text-slate-200 truncate pr-4">
                    {pole.name}
                  </span>
                  <span className="text-xs text-stone-500 dark:text-slate-400 whitespace-nowrap">
                    {pole.leadName}
                  </span>
                </div>
              ))}
              {data.poles.length === 0 && (
                <p className="text-sm text-stone-500 dark:text-slate-400 py-8 text-center">
                  Aucun pôle enregistré.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
