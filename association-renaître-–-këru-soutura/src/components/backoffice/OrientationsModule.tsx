import { Lock } from 'lucide-react';
import { useState } from 'react';
import type { OrientationRequest, OrientationStatus, UserAccount } from '../../domain/types';
import { canTransitionOrientationStatus, ORIENTATION_STATUS_ORDER } from '../../domain/validators';
import { updateOrientationCase } from '../../services/dataService';

interface OrientationsModuleProps {
  user: UserAccount;
  orientations: OrientationRequest[];
  onRefresh: () => Promise<void>;
}

export function OrientationsModule({ user, orientations, onRefresh }: OrientationsModuleProps) {
  const [selected, setSelected] = useState<OrientationRequest | null>(orientations[0] ?? null);
  const [statusFilter, setStatusFilter] = useState<string>('Toutes');
  const [editStatus, setEditStatus] = useState<OrientationStatus>(
    orientations[0]?.status ?? 'Nouvelle demande',
  );
  const [editOrientation, setEditOrientation] = useState(
    orientations[0]?.proposedOrientation ?? '',
  );
  const [editAssignee, setEditAssignee] = useState(
    orientations[0]?.assignedToName ?? user.displayName,
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const selectItem = (item: OrientationRequest) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditOrientation(item.proposedOrientation ?? '');
    setEditAssignee(item.assignedToName || user.displayName);
    setFeedback('');
  };

  const filtered = orientations.filter(
    (o) => statusFilter === 'Toutes' || o.status === statusFilter,
  );

  const handleSave = async () => {
    if (!selected) return;
    if (!canTransitionOrientationStatus(selected.status, editStatus, user.role === 'super_admin')) {
      setFeedback('Un dossier clôturé ne peut être rouvert que par un Super administrateur.');
      return;
    }
    setSaving(true);
    setFeedback('');
    try {
      await updateOrientationCase(user, selected.id, {
        status: editStatus,
        proposedOrientation: editOrientation,
        assignedToName: editAssignee,
      });
      await onRefresh();
      setFeedback('Dossier mis à jour et journalisé avec succès.');
    } catch (err) {
      console.error(err);
      setFeedback('Erreur lors de la mise à jour du dossier.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#0F766E]" />
            <span>Traitement confidentiel des demandes d’orientation</span>
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Accès restreint. Toute modification est enregistrée dans le journal d’audit.
          </p>
        </div>

        <select
          aria-label="Filtrer par statut"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="Toutes">Tous les statuts</option>
          {ORIENTATION_STATUS_ORDER.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          Aucune demande d’orientation dans cette vue.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectItem(item)}
                className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${
                  selected?.id === item.id ? 'bg-[#0B2C5F]/5' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#0B2C5F] tabular-nums">
                    {item.referenceCode}
                  </span>
                  <span>{item.status}</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 mt-1">{item.aidType}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {item.pseudonym || 'Anonyme'} · {item.contactChannel}
                </p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <p className="font-mono text-sm font-semibold text-[#0B2C5F]">
                    {selected.referenceCode}
                  </p>
                  <h2 className="text-lg font-semibold text-slate-900">{selected.aidType}</h2>
                </div>
                <span className="text-xs font-medium text-[#0F766E]">{selected.status}</span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Pseudonyme</dt>
                  <dd className="font-medium text-slate-900">{selected.pseudonym || 'Non renseigné'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Canal & coordonnée</dt>
                  <dd className="font-medium text-slate-900">
                    {selected.contactChannel}
                    {selected.contactValue ? ` · ${selected.contactValue}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Préférence horaire</dt>
                  <dd className="font-medium text-slate-900">{selected.contactPreference}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Consentement</dt>
                  <dd className="font-medium text-[#0F766E]">Recueilli</dd>
                </div>
                {selected.shortNote && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">Précision transmise</dt>
                    <dd className="text-slate-700 mt-1">{selected.shortNote}</dd>
                  </div>
                )}
              </dl>

              <div className="pt-4 border-t border-slate-200 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Statut administratif
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as OrientationStatus)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {ORIENTATION_STATUS_ORDER.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Référent(e) en charge
                    </label>
                    <input
                      type="text"
                      value={editAssignee}
                      onChange={(e) => setEditAssignee(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Orientation proposée (structure vers laquelle la personne est orientée)
                  </label>
                  <textarea
                    rows={3}
                    value={editOrientation}
                    onChange={(e) => setEditOrientation(e.target.value)}
                    placeholder="Ex. : Orientée vers la Boutique de Droit AJS Sacré-Cœur..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                {feedback && <p className="text-xs font-medium text-[#0F766E]">{feedback}</p>}

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B2C5F] hover:bg-[#09234B] rounded-lg disabled:opacity-60"
                >
                  {saving ? 'Enregistrement...' : 'Enregistrer le suivi'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
