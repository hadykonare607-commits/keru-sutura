import { CalendarDays, Table } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { getPermissionsForUser } from '../../domain/permissions';
import type {
  AssociationProject,
  MeetingRecord,
  OperationalPole,
  ProjectStatus,
  UserAccount,
} from '../../domain/types';
import { saveMeetingRecord, saveProjectRecord } from '../../services/dataService';

interface ProjectsModuleProps {
  user: UserAccount;
  projects: AssociationProject[];
  poles: OperationalPole[];
  onRefresh: () => Promise<void>;
}

export function ProjectsModule({ user, projects, poles, onRefresh }: ProjectsModuleProps) {
  const perms = getPermissionsForUser(user);
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [objectives, setObjectives] = useState('');
  const [poleId, setPoleId] = useState(poles[0]?.id ?? 'pole-projets');
  const [leadName, setLeadName] = useState(user.displayName);
  const [startDate, setStartDate] = useState('2026-12-15');
  const [dueDate, setDueDate] = useState('2027-03-30');
  const [status, setStatus] = useState<ProjectStatus>('Planifié');
  const [progress, setProgress] = useState(15);
  const [resourcesNeeded, setResourcesNeeded] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !objectives.trim()) return;
    setSaving(true);
    try {
      await saveProjectRecord(user, {
        title,
        objectives,
        poleId,
        leadName,
        assignedMembersCount: 3,
        startDate,
        dueDate,
        status,
        progress,
        resourcesNeeded,
      });
      setTitle('');
      setObjectives('');
      setResourcesNeeded('');
      setShowForm(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const sortedByDue = [...projects].sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Activités et projets associatifs
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Planification, échéances, ressources, comptes rendus et évaluation des résultats.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                viewMode === 'table' ? 'bg-white text-[#0B2C5F] shadow-sm' : 'text-slate-600'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>Tableau</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                viewMode === 'calendar' ? 'bg-white text-[#0B2C5F] shadow-sm' : 'text-slate-600'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Calendrier</span>
            </button>
          </div>

          {perms.canManageProjects && (
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B2C5F] rounded-lg whitespace-nowrap"
            >
              {showForm ? 'Fermer' : 'Nouveau projet'}
            </button>
          )}
        </div>
      </div>

      {showForm && perms.canManageProjects && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Intitulé du projet"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <textarea
            required
            rows={2}
            placeholder="Objectifs et résultats attendus"
            value={objectives}
            onChange={(e) => setObjectives(e.target.value)}
            className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <select
            value={poleId}
            onChange={(e) => setPoleId(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            {poles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Responsable"
            value={leadName}
            onChange={(e) => setLeadName(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="À préparer">À préparer</option>
            <option value="Planifié">Planifié</option>
            <option value="En cours">En cours</option>
            <option value="Suspendu">Suspendu</option>
            <option value="Terminé">Terminé</option>
            <option value="Archivé">Archivé</option>
          </select>
          <input
            type="number"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            placeholder="Avancement (%)"
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            placeholder="Ressources nécessaires"
            value={resourcesNeeded}
            onChange={(e) => setResourcesNeeded(e.target.value)}
            className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0F766E] rounded-lg"
            >
              {saving ? 'Création...' : 'Créer le projet'}
            </button>
          </div>
        </form>
      )}

      {viewMode === 'table' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs text-slate-500 bg-slate-50">
              <tr>
                <th className="py-3 px-4 font-medium">Projet & Objectifs</th>
                <th className="py-3 px-4 font-medium">Responsable</th>
                <th className="py-3 px-4 font-medium">Échéance</th>
                <th className="py-3 px-4 font-medium">Statut</th>
                <th className="py-3 px-4 font-medium text-right">Avancement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{p.title}</p>
                    <p className="text-xs text-slate-500 max-w-md">{p.objectives}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700">{p.leadName}</td>
                  <td className="py-3 px-4 text-xs font-mono text-slate-600 tabular-nums">
                    {p.dueDate}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-[#0F766E]">{p.status}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                    {p.progress}%
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    Aucun projet enregistré.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedByDue.map((p) => (
            <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 tabular-nums">
                <span>
                  {p.startDate} → {p.dueDate}
                </span>
                <span className="font-sans font-semibold text-[#0F766E]">{p.status}</span>
              </div>
              <h2 className="text-base font-semibold text-[#0B2C5F]">{p.title}</h2>
              <p className="text-xs text-slate-600">{p.objectives}</p>
              <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                <span>{p.leadName}</span>
                <span className="font-mono tabular-nums">{p.progress}%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface MeetingsModuleProps {
  user: UserAccount;
  meetings: MeetingRecord[];
  onRefresh: () => Promise<void>;
}

export function MeetingsModule({ user, meetings, onRefresh }: MeetingsModuleProps) {
  const perms = getPermissionsForUser(user);
  const [selected, setSelected] = useState<MeetingRecord | null>(meetings[0] ?? null);
  const [showNew, setShowNew] = useState(false);

  const [title, setTitle] = useState('');
  const [meetingType, setMeetingType] =
    useState<MeetingRecord['meetingType']>('Bureau exécutif');
  const [date, setDate] = useState('2026-12-20');
  const [time, setTime] = useState('17:00');
  const [location, setLocation] = useState('Dakar / Visioconférence');
  const [agenda, setAgenda] = useState('');
  const [minutesPV, setMinutesPV] = useState(meetings[0]?.minutesPV ?? '');
  const [decisions, setDecisions] = useState(meetings[0]?.decisions ?? '');
  const [actionItems, setActionItems] = useState(meetings[0]?.actionItems ?? '');
  const [saving, setSaving] = useState(false);

  const selectMeeting = (m: MeetingRecord) => {
    setSelected(m);
    setMinutesPV(m.minutesPV ?? '');
    setDecisions(m.decisions ?? '');
    setActionItems(m.actionItems ?? '');
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !agenda.trim()) return;
    setSaving(true);
    try {
      await saveMeetingRecord(user, {
        title,
        meetingType,
        date,
        time,
        location,
        agenda,
        participants: ['Bureau exécutif'],
        status: 'Programmée',
      });
      setTitle('');
      setAgenda('');
      setShowNew(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleSavePV = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await saveMeetingRecord(user, {
        ...selected,
        minutesPV,
        decisions,
        actionItems,
        status: 'Tenue',
      });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Réunions, convocations et procès-verbaux
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Le Secrétariat général administre les procès-verbaux, décisions et archives officielles.
          </p>
        </div>
        {perms.canManageMeetingsPV && (
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#0B2C5F] rounded-lg whitespace-nowrap"
          >
            {showNew ? 'Fermer' : 'Programmer une réunion'}
          </button>
        )}
      </div>

      {showNew && perms.canManageMeetingsPV && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Objet de la réunion"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <select
            value={meetingType}
            onChange={(e) => setMeetingType(e.target.value as MeetingRecord['meetingType'])}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="Bureau exécutif">Bureau exécutif</option>
            <option value="Assemblée générale">Assemblée générale</option>
            <option value="Réunion de pôle">Réunion de pôle</option>
            <option value="Comité de suivi">Comité de suivi</option>
          </select>
          <input
            required
            placeholder="Lieu / Lien"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <textarea
            required
            rows={3}
            placeholder="Ordre du jour"
            value={agenda}
            onChange={(e) => setAgenda(e.target.value)}
            className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0F766E] rounded-lg"
            >
              Enregistrer la convocation
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {meetings.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => selectMeeting(m)}
              className={`w-full text-left p-4 hover:bg-slate-50 ${
                selected?.id === m.id ? 'bg-[#0B2C5F]/5' : ''
              }`}
            >
              <p className="text-xs text-slate-500 tabular-nums">
                {m.date} · {m.time} · {m.status}
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{m.title}</p>
              <p className="text-xs text-slate-500">{m.meetingType}</p>
            </button>
          ))}
          {meetings.length === 0 && (
            <p className="p-6 text-sm text-slate-500 text-center">Aucune réunion enregistrée.</p>
          )}
        </div>

        {selected && (
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <p className="text-xs text-[#0F766E] font-medium">
                {selected.meetingType} · {selected.date} à {selected.time} · {selected.location}
              </p>
              <h2 className="text-lg font-semibold text-slate-900 mt-1">{selected.title}</h2>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Ordre du jour
              </h3>
              <p className="text-sm text-slate-700 whitespace-pre-line mt-1">{selected.agenda}</p>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Procès-verbal (PV)
                </label>
                <textarea
                  rows={4}
                  readOnly={!perms.canManageMeetingsPV}
                  value={minutesPV}
                  onChange={(e) => setMinutesPV(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Décisions actées
                </label>
                <textarea
                  rows={2}
                  readOnly={!perms.canManageMeetingsPV}
                  value={decisions}
                  onChange={(e) => setDecisions(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tâches attribuées après réunion
                </label>
                <textarea
                  rows={2}
                  readOnly={!perms.canManageMeetingsPV}
                  value={actionItems}
                  onChange={(e) => setActionItems(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              {perms.canManageMeetingsPV && (
                <button
                  type="button"
                  onClick={handleSavePV}
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#0B2C5F] rounded-lg"
                >
                  {saving ? 'Sauvegarde...' : 'Valider le procès-verbal'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
