import { useState, type FormEvent } from 'react';
import { getPermissionsForUser } from '../../domain/permissions';
import type {
  AssociationMember,
  MemberCategory,
  MobilizationSubmission,
  OperationalPole,
  UserAccount,
} from '../../domain/types';
import {
  saveMemberRecord,
  updateMobilizationStatus,
  updatePoleProgram,
} from '../../services/dataService';

interface MembersModuleProps {
  user: UserAccount;
  members: AssociationMember[];
  poles: OperationalPole[];
  mobilizations: MobilizationSubmission[];
  onRefresh: () => Promise<void>;
}

export function MembersModule({
  user,
  members,
  poles,
  mobilizations,
  onRefresh,
}: MembersModuleProps) {
  const perms = getPermissionsForUser(user);
  const [categoryFilter, setCategoryFilter] = useState('Tous');
  const [showForm, setShowForm] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<MemberCategory>('Membre actif');
  const [roleTitle, setRoleTitle] = useState('');
  const [poleId, setPoleId] = useState(poles[0]?.id ?? 'pole-accompagnement');
  const [skillsText, setSkillsText] = useState('');
  const [membershipPaid, setMembershipPaid] = useState(false);
  const [saving, setSaving] = useState(false);

  const filtered = members.filter(
    (m) => categoryFilter === 'Tous' || m.category === categoryFilter,
  );

  const handleAddMember = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setSaving(true);
    try {
      await saveMemberRecord(user, {
        fullName,
        email,
        phone,
        category,
        roleTitle,
        poleId,
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 10),
        status: 'Actif',
        membershipPaid,
        joinedAt: new Date().toISOString().slice(0, 10),
      });
      setFullName('');
      setEmail('');
      setPhone('');
      setRoleTitle('');
      setSkillsText('');
      setShowForm(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Gestion des membres et bénévoles
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Membres fondateurs, actifs, sympathisants, d’honneur et bénévoles affectés aux pôles.
          </p>
        </div>
        {perms.canManageMembers && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#0B2C5F] rounded-lg hover:bg-[#09234B] whitespace-nowrap"
          >
            {showForm ? 'Fermer le formulaire' : 'Ajouter un membre'}
          </button>
        )}
      </div>

      {showForm && perms.canManageMembers && (
        <form
          onSubmit={handleAddMember}
          className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <input
            required
            placeholder="Nom complet"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            required
            type="email"
            placeholder="Adresse e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            placeholder="Téléphone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as MemberCategory)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="Membre fondateur">Membre fondateur</option>
            <option value="Membre actif">Membre actif</option>
            <option value="Membre sympathisant">Membre sympathisant</option>
            <option value="Membre d'honneur">Membre d’honneur</option>
            <option value="Bénévole">Bénévole</option>
          </select>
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
            placeholder="Fonction / Responsabilité"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            placeholder="Compétences (séparées par virgule)"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={membershipPaid}
              onChange={(e) => setMembershipPaid(e.target.checked)}
            />
            <span>Cotisation à jour</span>
          </label>
          <div className="sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0F766E] rounded-lg"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer la fiche'}
            </button>
          </div>
        </form>
      )}

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-1.5">
        {[
          'Tous',
          'Membre fondateur',
          'Membre actif',
          'Membre sympathisant',
          "Membre d'honneur",
          'Bénévole',
        ].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
              categoryFilter === cat
                ? 'bg-[#0B2C5F] text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Members Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs text-slate-500 bg-slate-50">
            <tr>
              <th className="py-3 px-4 font-medium">Nom</th>
              <th className="py-3 px-4 font-medium">Catégorie</th>
              <th className="py-3 px-4 font-medium">Pôle</th>
              <th className="py-3 px-4 font-medium">Compétences</th>
              <th className="py-3 px-4 font-medium">Adhésion</th>
              <th className="py-3 px-4 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50/70">
                <td className="py-3 px-4">
                  <p className="font-semibold text-slate-900">{m.fullName}</p>
                  <p className="text-xs text-slate-500">{m.email}</p>
                </td>
                <td className="py-3 px-4 text-slate-700">{m.category}</td>
                <td className="py-3 px-4 text-slate-600 text-xs">
                  {poles.find((p) => p.id === m.poleId)?.name ?? m.poleId}
                </td>
                <td className="py-3 px-4 text-xs text-slate-600">
                  {(m.skills ?? []).join(' · ') || 'Non renseigné'}
                </td>
                <td className="py-3 px-4 text-xs">
                  {m.membershipPaid ? 'À jour' : 'En attente'}
                </td>
                <td className="py-3 px-4 text-xs font-medium text-[#0F766E]">{m.status}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500">
                  Aucun membre dans cette catégorie.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobilization Submissions Inbox */}
      {mobilizations.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            Candidatures bénévoles & propositions de partenariat reçues
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {mobilizations.map((sub) => (
              <div
                key={sub.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-slate-500">
                    {sub.submissionType === 'benevole' ? 'Candidature bénévole' : 'Proposition partenaire'}{' '}
                    · {sub.status}
                  </p>
                  <p className="text-sm font-semibold text-slate-900">
                    {sub.fullNameOrOrg} ({sub.email})
                  </p>
                  <p className="text-xs text-slate-600">
                    {sub.skillsOrDomain} · {sub.availabilityOrProposal}
                  </p>
                </div>
                {perms.canManageMembers && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await updateMobilizationStatus(user, sub.id, 'Validé');
                        await onRefresh();
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-[#0F766E] rounded-lg"
                    >
                      Valider
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await updateMobilizationStatus(user, sub.id, 'Archivé');
                        await onRefresh();
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg"
                    >
                      Archiver
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface PolesModuleProps {
  user: UserAccount;
  poles: OperationalPole[];
  members: AssociationMember[];
  onRefresh: () => Promise<void>;
}

export function PolesModule({ user, poles, members, onRefresh }: PolesModuleProps) {
  const perms = getPermissionsForUser(user);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [programDraft, setProgramDraft] = useState('');
  const [achievementsDraft, setAchievementsDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const startEdit = (pole: OperationalPole) => {
    setEditingId(pole.id);
    setProgramDraft(pole.programSummary ?? '');
    setAchievementsDraft(pole.achievementsLog ?? '');
  };

  const handleSave = async (poleId: string) => {
    setSaving(true);
    try {
      await updatePoleProgram(user, poleId, programDraft, achievementsDraft);
      setEditingId(null);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-900">
          Les 6 pôles opérationnels
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Structures opérationnelles placées sous la supervision du Bureau exécutif (sans création
          d’organes statutaires supplémentaires).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {poles.map((pole) => {
          const poleMembers = members.filter((m) => m.poleId === pole.id);
          const canEditThisPole =
            perms.canManageMembers ||
            (user.role === 'responsable_pole' && user.poleId === pole.id);

          return (
            <article
              key={pole.id}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="space-y-1">
                <p className="text-xs text-[#0F766E] font-medium">
                  Responsable : {pole.leadName} · {poleMembers.length} membre(s) affecté(s)
                </p>
                <h2 className="text-lg font-semibold text-[#0B2C5F]">{pole.name}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{pole.description}</p>
              </div>

              {(pole.missions?.length ?? 0) > 0 && (
                <div className="text-xs text-slate-700 space-y-1 pt-2 border-t border-slate-100">
                  <p className="font-semibold text-slate-900">Missions & objectifs :</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {pole.missions?.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                </div>
              )}

              {editingId === pole.id ? (
                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Programme d’activités
                    </label>
                    <textarea
                      rows={2}
                      value={programDraft}
                      onChange={(e) => setProgramDraft(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Comptes rendus & réalisations
                    </label>
                    <textarea
                      rows={2}
                      value={achievementsDraft}
                      onChange={(e) => setAchievementsDraft(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSave(pole.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0B2C5F] rounded-lg"
                    >
                      Enregistrer
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3 py-1.5 text-xs text-slate-600 border border-slate-300 rounded-lg"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                  <p>
                    <strong className="text-slate-800">Programme :</strong>{' '}
                    {pole.programSummary || 'Non renseigné'}
                  </p>
                  <p>
                    <strong className="text-slate-800">Réalisations :</strong>{' '}
                    {pole.achievementsLog || 'Aucune saisie'}
                  </p>
                  {canEditThisPole && (
                    <button
                      type="button"
                      onClick={() => startEdit(pole)}
                      className="text-xs font-semibold text-[#0B2C5F] hover:underline pt-1"
                    >
                      Mettre à jour le programme et compte rendu
                    </button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
