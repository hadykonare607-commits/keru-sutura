import { Download, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { aggregateObservatoryStats } from '../../domain/analytics';
import { getPermissionsForUser, ROLE_LABELS } from '../../domain/permissions';
import type {
  AuditLog,
  DirectoryStructure,
  ObservatoryResponse,
  ObservatorySurvey,
  ResourceArticle,
  UserAccount,
  UserRole,
} from '../../domain/types';
import {
  saveDirectoryStructure,
  saveObservatorySurvey,
  saveResourceArticle,
  seedInstitutionalCatalog,
  updateUserPermissions,
} from '../../services/dataService';

interface ObservatoryModuleProps {
  user: UserAccount;
  surveys: ObservatorySurvey[];
  responses: ObservatoryResponse[];
  structures: DirectoryStructure[];
  onRefresh: () => Promise<void>;
}

export function ObservatoryModule({
  user,
  surveys,
  responses,
  structures,
  onRefresh,
}: ObservatoryModuleProps) {
  const perms = getPermissionsForUser(user);
  const stats = aggregateObservatoryStats({ responses, surveys, structures });

  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [thematic, setThematic] = useState('');
  const [description, setDescription] = useState('');
  const [peopleSensitized, setPeopleSensitized] = useState(0);
  const [participantsCount, setParticipantsCount] = useState(0);
  const [saving, setSaving] = useState(false);

  const handleCreateSurvey = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !thematic.trim()) return;
    setSaving(true);
    try {
      await saveObservatorySurvey(user, {
        title,
        thematic,
        description: description || thematic,
        status: 'Active',
        peopleSensitized,
        participantsCount,
      });
      setTitle('');
      setThematic('');
      setDescription('');
      setShowNew(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const exportReport = () => {
    const lines = [
      'OBSERVATOIRE DES VIOLENCES · ASSOCIATION RENAÎTRE KËRU SOUTURA',
      `Date du rapport : ${new Date().toISOString().slice(0, 10)}`,
      'NOTE METHODOLOGIQUE : Données strictement anonymisées et séparées des demandes confidentielles.',
      '',
      `Enquêtes enregistrées : ${stats.totalSurveys}`,
      `Réponses anonymes collectées : ${stats.totalResponses}`,
      `Personnes sensibilisées (campagnes) : ${stats.totalSensitized}`,
      `Participants aux activités : ${stats.totalParticipants}`,
      `Structures référencées validées : ${stats.validatedStructuresCount}`,
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-observatoire-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Observatoire des violences et suivi-évaluation
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Études anonymes et bilan des campagnes, distincts des dossiers individuels d’orientation.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportReport}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B2C5F] bg-white border border-slate-300 rounded-lg"
          >
            <Download className="w-4 h-4" />
            <span>Rapport d’impact</span>
          </button>
          {perms.canManageObservatory && (
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0B2C5F] rounded-lg"
            >
              {showNew ? 'Fermer' : 'Nouvelle étude anonyme'}
            </button>
          )}
        </div>
      </div>

      {/* Methodological separation notice */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 leading-relaxed">
        <strong>Séparation méthodologique :</strong> Les graphiques ci-dessous agrègent uniquement
        les questionnaires anonymes publics et les bilans d’activités de terrain. Ils ne constituent
        pas une enquête statistique nationale représentative et n’exploitent aucune donnée
        confidentielle des personnes accompagnées.
      </div>

      {showNew && perms.canManageObservatory && (
        <form
          onSubmit={handleCreateSurvey}
          className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Titre du questionnaire / étude"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            required
            placeholder="Thématique"
            value={thematic}
            onChange={(e) => setThematic(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="number"
            min={0}
            placeholder="Personnes sensibilisées"
            value={peopleSensitized}
            onChange={(e) => setPeopleSensitized(Number(e.target.value))}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="number"
            min={0}
            placeholder="Participants aux activités"
            value={participantsCount}
            onChange={(e) => setParticipantsCount(Number(e.target.value))}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <textarea
            rows={2}
            placeholder="Objectif de l'étude (sans donnée identifiante)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0F766E] rounded-lg"
            >
              Publier l’étude anonyme
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Personnes sensibilisées</p>
          <p className="text-2xl font-semibold text-[#0B2C5F] tabular-nums mt-1">
            {stats.totalSensitized}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Participants activités</p>
          <p className="text-2xl font-semibold text-[#0F766E] tabular-nums mt-1">
            {stats.totalParticipants}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Réponses anonymes</p>
          <p className="text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {stats.totalResponses}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Structures référencées</p>
          <p className="text-2xl font-semibold text-[#0B2C5F] tabular-nums mt-1">
            {stats.validatedStructuresCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Besoins d’information exprimés (enquêtes anonymes)
          </h2>
          {stats.needChartData.length === 0 ? (
            <p className="text-sm text-slate-500 py-10 text-center">
              En attente de réponses anonymes via le questionnaire public.
            </p>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.needChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Réponses" fill="#0B2C5F" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Répartition géographique des participations
          </h2>
          {stats.regionChartData.length === 0 ? (
            <p className="text-sm text-slate-500 py-10 text-center">
              Aucune donnée régionale collectée pour le moment.
            </p>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.regionChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Participations" fill="#0F766E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface EditorialModuleProps {
  user: UserAccount;
  resources: ResourceArticle[];
  structures: DirectoryStructure[];
  onRefresh: () => Promise<void>;
}

export function EditorialModule({ user, resources, structures, onRefresh }: EditorialModuleProps) {
  const perms = getPermissionsForUser(user);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ResourceArticle['category']>('Article pédagogique');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<ResourceArticle['status']>('publié');

  const [strName, setStrName] = useState('');
  const [strDomain, setStrDomain] = useState('');
  const [strType, setStrType] = useState<DirectoryStructure['type']>('Structure sociale');
  const [strCity, setStrCity] = useState('Dakar');
  const [strPhone, setStrPhone] = useState('');
  const [strPresentation, setStrPresentation] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSaveArticle = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !content.trim()) return;
    setSaving(true);
    try {
      await saveResourceArticle(user, {
        title,
        category,
        summary,
        content,
        author: user.displayName,
        publishedDate: new Date().toISOString().slice(0, 10),
        status,
        language: 'fr',
      });
      setTitle('');
      setSummary('');
      setContent('');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStructure = async (e: FormEvent) => {
    e.preventDefault();
    if (!strName.trim() || !strPhone.trim()) return;
    setSaving(true);
    try {
      await saveDirectoryStructure(user, {
        name: strName,
        presentation: strPresentation || strDomain,
        domain: strDomain || 'Accompagnement',
        type: strType,
        city: strCity,
        phone: strPhone,
        isEmergency: false,
        isOfficialPartner: false,
        validated: true,
        lastVerifiedAt: new Date().toISOString().slice(0, 10),
      });
      setStrName('');
      setStrDomain('');
      setStrPhone('');
      setStrPresentation('');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-900">
          Contenus publics et annuaire des structures
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Publier ou archiver les ressources pédagogiques et actualiser les fiches vérifiées de
          l’annuaire.
        </p>
      </div>

      {perms.canManageEditorial && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveArticle}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-[#0B2C5F]">
              Publier un article ou guide pratique
            </h2>
            <input
              required
              placeholder="Titre de la ressource"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ResourceArticle['category'])}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Article pédagogique">Article pédagogique</option>
                <option value="Guide pratique">Guide pratique</option>
                <option value="Fiche d'information">Fiche d’information</option>
                <option value="Droits fondamentaux">Droits fondamentaux</option>
                <option value="Campagne de prévention">Campagne de prévention</option>
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ResourceArticle['status'])}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="publié">Publié</option>
                <option value="brouillon">Brouillon</option>
                <option value="archivé">Archivé</option>
              </select>
            </div>
            <input
              required
              placeholder="Résumé court"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <textarea
              required
              rows={4}
              placeholder="Contenu pédagogique complet"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B2C5F] rounded-lg"
            >
              Enregistrer la ressource
            </button>
          </form>

          <form
            onSubmit={handleSaveStructure}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-[#0F766E]">
              Ajouter une structure vérifiée à l’annuaire
            </h2>
            <input
              required
              placeholder="Nom de la structure"
              value={strName}
              onChange={(e) => setStrName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={strType}
                onChange={(e) => setStrType(e.target.value as DirectoryStructure['type'])}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Service public">Service public</option>
                <option value="Structure sociale">Structure sociale</option>
                <option value="Organisation spécialisée">Organisation spécialisée</option>
                <option value="Structure d'écoute">Structure d’écoute</option>
                <option value="Professionnel qualifié">Professionnel qualifié</option>
                <option value="Association partenaire">Association partenaire</option>
              </select>
              <input
                required
                placeholder="Ville / Région"
                value={strCity}
                onChange={(e) => setStrCity(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Domaine d'intervention"
                value={strDomain}
                onChange={(e) => setStrDomain(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                required
                placeholder="Téléphone public"
                value={strPhone}
                onChange={(e) => setStrPhone(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Présentation et conditions d'accès"
              value={strPresentation}
              onChange={(e) => setStrPresentation(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0F766E] rounded-lg"
            >
              Valider et ajouter à l’annuaire
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Ressources enregistrées ({resources.length})
          </h3>
          <div className="divide-y divide-slate-100">
            {resources.map((r) => (
              <div key={r.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-medium text-slate-900">{r.title}</p>
                  <p className="text-slate-500">
                    {r.category} · {r.status}
                  </p>
                </div>
                {perms.canManageEditorial && r.status !== 'archivé' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await saveResourceArticle(user, { ...r, status: 'archivé' });
                      await onRefresh();
                    }}
                    className="text-slate-600 hover:text-slate-900 underline shrink-0"
                  >
                    Archiver
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Structures de l’annuaire ({structures.length})
          </h3>
          <div className="divide-y divide-slate-100">
            {structures.map((s) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-medium text-slate-900">{s.name}</p>
                  <p className="text-slate-500">
                    {s.city} · Vérifié le {s.lastVerifiedAt}
                  </p>
                </div>
                <span className="text-[#0F766E] font-medium shrink-0">
                  {s.validated ? 'Validée' : 'En attente'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AdminModuleProps {
  user: UserAccount;
  users: UserAccount[];
  auditLogs: AuditLog[];
  onRefresh: () => Promise<void>;
}

export function AdminModule({ user, users, auditLogs, onRefresh }: AdminModuleProps) {
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMessage('');
    try {
      const count = await seedInstitutionalCatalog(user);
      await onRefresh();
      setSeedMessage(`${count} fiches de référence initialisées dans Firestore.`);
    } catch (err) {
      console.error(err);
      setSeedMessage("Erreur lors de l'initialisation.");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-[#0F766E]" />
          <span>Sécurité, autorisations et journal d’audit (CDP)</span>
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Gestion des rôles, contrôle d’accès aux demandes confidentielles et journal immuable des
          actions administratives.
        </p>
      </div>

      {/* Institutional Reference Seed Button */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">
            Initialisation du référentiel associatif dans Firestore
          </h2>
          <p className="text-xs text-slate-600">
            Enregistre les 6 pôles opérationnels, l’annuaire vérifié du Sénégal, les fiches
            pédagogiques et les premiers modèles de suivi dans votre base de données sécurisée.
          </p>
          {seedMessage && <p className="text-xs font-semibold text-[#0F766E]">{seedMessage}</p>}
        </div>
        <button
          type="button"
          onClick={handleSeed}
          disabled={seeding}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B2C5F] rounded-lg hover:bg-[#09234B] whitespace-nowrap shrink-0"
        >
          {seeding ? 'Initialisation...' : 'Initialiser le référentiel'}
        </button>
      </div>

      {/* Users RBAC table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <div className="p-4 border-b border-slate-200 font-semibold text-sm text-slate-900">
          Comptes et autorisations ({users.length})
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
            <tr>
              <th className="py-2.5 px-4">Utilisateur</th>
              <th className="py-2.5 px-4">Rôle</th>
              <th className="py-2.5 px-4">Accès confidentiel</th>
              <th className="py-2.5 px-4">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.map((u) => (
              <tr key={u.uid}>
                <td className="py-3 px-4">
                  <p className="font-semibold text-slate-900">{u.displayName}</p>
                  <p className="text-slate-500">{u.email}</p>
                </td>
                <td className="py-3 px-4">
                  <select
                    aria-label={`Rôle de ${u.displayName}`}
                    value={u.role}
                    onChange={async (e) => {
                      await updateUserPermissions(user, u.uid, {
                        role: e.target.value as UserRole,
                        poleId: u.poleId,
                        canViewConfidential: u.canViewConfidential,
                        active: u.active,
                      });
                      await onRefresh();
                    }}
                    className="px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
                  >
                    {Object.entries(ROLE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(u.canViewConfidential)}
                      onChange={async (e) => {
                        await updateUserPermissions(user, u.uid, {
                          role: u.role,
                          poleId: u.poleId,
                          canViewConfidential: e.target.checked,
                          active: u.active,
                        });
                        await onRefresh();
                      }}
                    />
                    <span>Habilité(e)</span>
                  </label>
                </td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={async () => {
                      await updateUserPermissions(user, u.uid, {
                        role: u.role,
                        poleId: u.poleId,
                        canViewConfidential: u.canViewConfidential,
                        active: !u.active,
                      });
                      await onRefresh();
                    }}
                    className={`px-2.5 py-1 rounded-md font-medium ${
                      u.active
                        ? 'bg-emerald-50 text-[#0F766E]'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {u.active ? 'Actif' : 'Inactif (Activer)'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Audit Logs */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <div className="p-4 border-b border-slate-200 font-semibold text-sm text-slate-900">
          Journal des actions administratives ({auditLogs.length})
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
            <tr>
              <th className="py-2.5 px-4">Acteur</th>
              <th className="py-2.5 px-4">Action</th>
              <th className="py-2.5 px-4">Cible</th>
              <th className="py-2.5 px-4">Détail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {auditLogs.map((log) => (
              <tr key={log.id}>
                <td className="py-2.5 px-4">
                  <p className="font-medium text-slate-900">{log.actorEmail}</p>
                  <p className="text-slate-500">{log.actorRole}</p>
                </td>
                <td className="py-2.5 px-4 font-mono text-[#0B2C5F]">{log.action}</td>
                <td className="py-2.5 px-4 text-slate-600">{log.targetCollection}</td>
                <td className="py-2.5 px-4 text-slate-700">{log.summary}</td>
              </tr>
            ))}
            {auditLogs.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-slate-500">
                  Aucune action journalisée pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
