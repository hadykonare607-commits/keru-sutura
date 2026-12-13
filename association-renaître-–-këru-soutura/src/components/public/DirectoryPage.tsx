import { CheckCircle2, MapPin, Phone, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DirectoryStructure } from '../../domain/types';

interface DirectoryPageProps {
  structures: DirectoryStructure[];
}

export function DirectoryPage({ structures }: DirectoryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('Tous');

  const validatedStructures = useMemo(
    () => structures.filter((s) => s.validated),
    [structures],
  );

  const types = [
    'Tous',
    'Service public',
    'Organisation spécialisée',
    "Structure d'écoute",
    'Structure sociale',
    'Association partenaire',
    'Professionnel qualifié',
  ];

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return validatedStructures.filter((item) => {
      const matchesType = selectedType === 'Tous' || item.type === selectedType;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.presentation.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [validatedStructures, searchQuery, selectedType]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold tracking-widest uppercase text-[#0D6E66] dark:text-teal-400">
          Répertoire national vérifié
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A2246] dark:text-white">
          Annuaire des structures d’accompagnement
        </h1>
        <p className="text-base text-stone-600 dark:text-slate-300 leading-relaxed">
          Chaque structure publiée ici fait l’objet d’une vérification administrative préalable.
          Seules les structures ayant signé une convention validée portent la mention de partenaire
          officiel.
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <label htmlFor="directory-search" className="sr-only">
            Rechercher une structure par nom, ville ou domaine
          </label>
          <input
            id="directory-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par ville (Dakar, Saint-Louis...), domaine juridique, médical, écoute..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white/75 dark:bg-[#0B172E]/80 text-stone-900 dark:text-slate-100 border border-stone-200 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D6E66]/20 focus:border-[#0D6E66] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrer par catégorie de structure">
          {types.map((typeLabel) => (
            <button
              key={typeLabel}
              type="button"
              onClick={() => setSelectedType(typeLabel)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
                selectedType === typeLabel
                  ? 'bg-[#0A2246] dark:bg-teal-600 text-white'
                  : 'bg-[#FAF8F5]/80 dark:bg-white/10 text-stone-700 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-white/15'
              }`}
            >
              {typeLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center space-y-2">
          <p className="text-base font-medium text-[#0A2246] dark:text-white">
            Aucune structure ne correspond à votre recherche.
          </p>
          <p className="text-sm text-stone-500 dark:text-slate-400">
            Essayez d’élargir vos critères ou réinitialisez les filtres.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="glass-card hover:-translate-y-1 transition-all duration-200 rounded-3xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                  <span className="font-semibold text-[#0D6E66] dark:text-teal-300">{item.type}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.domain}</span>
                  <span aria-hidden="true">·</span>
                  <span>Vérifié le {item.lastVerifiedAt}</span>
                </div>

                <h2 className="text-lg font-semibold text-[#0A2246] dark:text-white">{item.name}</h2>
                <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">{item.presentation}</p>

                {item.isOfficialPartner && item.validated && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D6E66] dark:text-teal-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Partenaire officiel validé</span>
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-stone-200/70 dark:border-white/10 space-y-1.5 text-xs text-stone-600 dark:text-slate-300">
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span>
                    {item.city}
                    {item.address ? `, ${item.address}` : ''}
                  </span>
                </p>
                <p className="flex items-center gap-2 font-mono text-stone-800 dark:text-slate-200 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span>{item.phone}</span>
                  {item.email && <span className="font-sans text-stone-500 dark:text-slate-400">· {item.email}</span>}
                </p>
                {item.accessConditions && (
                  <p className="text-stone-500 dark:text-slate-400 pt-1">Accès : {item.accessConditions}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
