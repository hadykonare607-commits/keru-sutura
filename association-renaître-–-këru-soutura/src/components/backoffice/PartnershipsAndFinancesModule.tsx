import { Download } from 'lucide-react';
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
import { aggregateFinancialByMonth, formatXof } from '../../domain/analytics';
import { getPermissionsForUser } from '../../domain/permissions';
import type {
  FinancialEntry,
  PartnershipRecord,
  PartnershipStatus,
  UserAccount,
} from '../../domain/types';
import { saveFinancialEntry, savePartnershipRecord } from '../../services/dataService';

interface PartnershipsModuleProps {
  user: UserAccount;
  partnerships: PartnershipRecord[];
  onRefresh: () => Promise<void>;
}

export function PartnershipsModule({ user, partnerships, onRefresh }: PartnershipsModuleProps) {
  const perms = getPermissionsForUser(user);
  const [showForm, setShowForm] = useState(false);

  const [organization, setOrganization] = useState('');
  const [domain, setDomain] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [status, setStatus] = useState<PartnershipStatus>('Prospect');
  const [conventionRef, setConventionRef] = useState('');
  const [lastExchangeNote, setLastExchangeNote] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!organization.trim() || !domain.trim() || !contactName.trim()) return;
    setSaving(true);
    try {
      await savePartnershipRecord(user, {
        organization,
        domain,
        contactName,
        contactEmail,
        status,
        conventionRef,
        lastExchangeNote,
      });
      setOrganization('');
      setDomain('');
      setContactName('');
      setContactEmail('');
      setConventionRef('');
      setLastExchangeNote('');
      setShowForm(false);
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
            Gestion des partenariats institutionnels
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Suivi des prospects, conventions, échanges et collaborations confirmées.
          </p>
        </div>
        {perms.canManagePartnerships && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#0B2C5F] rounded-lg whitespace-nowrap"
          >
            {showForm ? 'Fermer' : 'Ajouter un partenaire'}
          </button>
        )}
      </div>

      {showForm && perms.canManagePartnerships && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Nom de l'institution / organisation"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            required
            placeholder="Domaine d'intervention"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            required
            placeholder="Contact référent"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="email"
            placeholder="Email professionnel"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as PartnershipStatus)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="Prospect">Prospect</option>
            <option value="Premier contact">Premier contact</option>
            <option value="Discussion en cours">Discussion en cours</option>
            <option value="Partenaire confirmé">Partenaire confirmé</option>
            <option value="Collaboration terminée">Collaboration terminée</option>
          </select>
          <input
            placeholder="Référence de convention"
            value={conventionRef}
            onChange={(e) => setConventionRef(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <textarea
            rows={2}
            placeholder="Suivi des échanges et historique"
            value={lastExchangeNote}
            onChange={(e) => setLastExchangeNote(e.target.value)}
            className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0F766E] rounded-lg"
            >
              Enregistrer le partenaire
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {partnerships.map((p) => (
          <article key={p.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#0F766E]">{p.status}</span>
              {p.conventionRef && (
                <span className="font-mono text-slate-500">{p.conventionRef}</span>
              )}
            </div>
            <h2 className="text-lg font-semibold text-[#0B2C5F]">{p.organization}</h2>
            <p className="text-xs text-slate-600">
              {p.domain} · Contact : {p.contactName}
              {p.contactEmail ? ` (${p.contactEmail})` : ''}
            </p>
            {p.lastExchangeNote && (
              <p className="text-sm text-slate-700 pt-2 border-t border-slate-100">
                {p.lastExchangeNote}
              </p>
            )}
          </article>
        ))}
        {partnerships.length === 0 && (
          <p className="text-sm text-slate-500">Aucun partenariat enregistré.</p>
        )}
      </div>
    </div>
  );
}

interface FinancesModuleProps {
  user: UserAccount;
  entries: FinancialEntry[];
  onRefresh: () => Promise<void>;
}

export function FinancesModule({ user, entries, onRefresh }: FinancesModuleProps) {
  const [entryType, setEntryType] = useState<'Recette' | 'Dépense'>('Recette');
  const [category, setCategory] = useState<FinancialEntry['category']>('Cotisation');
  const [amountXof, setAmountXof] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [projectTitle, setProjectTitle] = useState('');
  const [description, setDescription] = useState('');
  const [receiptRef, setReceiptRef] = useState('');
  const [saving, setSaving] = useState(false);

  const receipts = entries.filter((e) => e.entryType === 'Recette');
  const expenses = entries.filter((e) => e.entryType === 'Dépense');
  const totalReceipts = receipts.reduce((s, e) => s + e.amountXof, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amountXof, 0);
  const balance = totalReceipts - totalExpenses;
  const chartData = aggregateFinancialByMonth(entries);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const num = Number(amountXof);
    if (!num || num <= 0 || !description.trim()) return;
    setSaving(true);
    try {
      await saveFinancialEntry(user, {
        entryType,
        category,
        amountXof: num,
        date,
        projectTitle,
        description,
        receiptRef,
      });
      setAmountXof('');
      setProjectTitle('');
      setDescription('');
      setReceiptRef('');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    const header = 'Date;Type;Categorie;Montant_FCFA;Projet;Justificatif;Description;Enregistre_par\n';
    const rows = entries
      .map((e) =>
        [
          e.date,
          e.entryType,
          e.category,
          e.amountXof,
          e.projectTitle ?? '',
          e.receiptRef ?? '',
          e.description.replace(/;/g, ','),
          e.recordedBy,
        ].join(';'),
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-financier-renaitre-${new Date().toISOString().slice(0, 10)}.csv`;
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
            Gestion financière et trésorerie
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Accès réservé à la Trésorerie, à la Présidence et à l’administration générale.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B2C5F] bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
        >
          <Download className="w-4 h-4" />
          <span>Exporter rapport CSV</span>
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Total des recettes</p>
          <p className="text-2xl font-semibold text-[#0F766E] tabular-nums mt-1">
            {formatXof(totalReceipts)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Total des dépenses</p>
          <p className="text-2xl font-semibold text-amber-800 tabular-nums mt-1">
            {formatXof(totalExpenses)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Solde disponible</p>
          <p className="text-2xl font-semibold text-[#0B2C5F] tabular-nums mt-1">
            {formatXof(balance)}
          </p>
        </div>
      </div>

      {/* New Financial Entry */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        <h2 className="sm:col-span-2 lg:col-span-3 text-base font-semibold text-slate-900">
          Enregistrer une opération financière
        </h2>

        <select
          value={entryType}
          onChange={(e) => {
            const val = e.target.value as 'Recette' | 'Dépense';
            setEntryType(val);
            setCategory(val === 'Recette' ? 'Cotisation' : 'Activité terrain');
          }}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="Recette">Recette</option>
          <option value="Dépense">Dépense</option>
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as FinancialEntry['category'])}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        >
          {entryType === 'Recette' ? (
            <>
              <option value="Cotisation">Cotisation</option>
              <option value="Don">Don</option>
              <option value="Contribution volontaire">Contribution volontaire</option>
              <option value="Subvention">Subvention</option>
            </>
          ) : (
            <>
              <option value="Frais opérationnels">Frais opérationnels</option>
              <option value="Activité terrain">Activité terrain</option>
              <option value="Communication">Communication</option>
              <option value="Aide logistique">Aide logistique</option>
            </>
          )}
        </select>

        <input
          required
          type="number"
          min={1}
          placeholder="Montant en FCFA"
          value={amountXof}
          onChange={(e) => setAmountXof(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
        />

        <input
          required
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />

        <input
          placeholder="Projet associé (facultatif)"
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />

        <input
          placeholder="Référence justificatif / reçu"
          value={receiptRef}
          onChange={(e) => setReceiptRef(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />

        <input
          required
          placeholder="Libellé de l'opération"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="sm:col-span-2 lg:col-span-3 px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />

        <div className="sm:col-span-2 lg:col-span-3">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#0B2C5F] rounded-lg"
          >
            {saving ? 'Enregistrement...' : 'Enregistrer l’écriture'}
          </button>
        </div>
      </form>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Évolution mensuelle (FCFA)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="recettes" name="Recettes" fill="#0F766E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="depenses" name="Dépenses" fill="#B7791F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tables: Receipts & Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <div className="p-4 border-b border-slate-200 font-semibold text-sm text-[#0F766E]">
            Tableau des recettes ({receipts.length})
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Catégorie & Libellé</th>
                <th className="py-2.5 px-3 text-right">Montant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {receipts.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 px-3 font-mono tabular-nums">{r.date}</td>
                  <td className="py-2.5 px-3">
                    <p className="font-medium text-slate-900">{r.category}</p>
                    <p className="text-slate-500">{r.description}</p>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#0F766E] tabular-nums">
                    {formatXof(r.amountXof)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <div className="p-4 border-b border-slate-200 font-semibold text-sm text-amber-800">
            Tableau des dépenses ({expenses.length})
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Catégorie & Projet</th>
                <th className="py-2.5 px-3 text-right">Montant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {expenses.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 px-3 font-mono tabular-nums">{r.date}</td>
                  <td className="py-2.5 px-3">
                    <p className="font-medium text-slate-900">{r.category}</p>
                    <p className="text-slate-500">
                      {r.description}
                      {r.projectTitle ? ` (${r.projectTitle})` : ''}
                    </p>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-amber-800 tabular-nums">
                    {formatXof(r.amountXof)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
