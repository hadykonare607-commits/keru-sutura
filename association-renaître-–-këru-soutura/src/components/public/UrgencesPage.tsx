import { ArrowRight, PhoneCall, ShieldAlert } from 'lucide-react';
import type { DirectoryStructure } from '../../domain/types';
import type { PublicRoute } from './PublicHeader';

interface UrgencesPageProps {
  structures: DirectoryStructure[];
  onNavigate: (route: PublicRoute) => void;
}

export function UrgencesPage({ structures, onNavigate }: UrgencesPageProps) {
  const emergencyStructures = structures.filter((s) => s.validated && s.isEmergency);
  const specializedStructures = structures.filter((s) => s.validated && !s.isEmergency);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-3">
        <p className="text-xs font-semibold tracking-widest uppercase text-amber-700 dark:text-amber-300">
          Urgences & Protection immédiate · Sénégal
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A2246] dark:text-white">
          Services d’urgence et structures compétentes vérifiés
        </h1>
        <p className="text-base text-stone-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          Si vous ou une personne de votre entourage êtes en danger immédiat, contactez
          directement les services publics de secours ci-dessous. L’Association Renaître (Këru
          Soutura) n’est ni un service d’urgence, ni un cabinet médical ou juridique.
        </p>
      </div>

      <section className="space-y-5">
        <h2 className="text-xl font-semibold text-[#0A2246] dark:text-white flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-700 dark:text-amber-300" />
          <span>Numéros d’urgence nationaux (24h/24)</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {emergencyStructures.map((item) => (
            <article
              key={item.id}
              className="glass-card rounded-3xl p-6 flex flex-col justify-between space-y-5 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                  <span>{item.type}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.city}</span>
                  <span aria-hidden="true">·</span>
                  <span>Vérifié le {item.lastVerifiedAt}</span>
                </div>
                <h3 className="text-lg font-semibold text-[#0A2246] dark:text-white">{item.name}</h3>
                <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">{item.presentation}</p>
                {item.accessConditions && (
                  <p className="text-xs text-stone-500 dark:text-slate-400">{item.accessConditions}</p>
                )}
              </div>

              <div className="pt-4 border-t border-stone-200/70 dark:border-white/10 flex items-center justify-between gap-4">
                <span className="font-mono text-2xl font-semibold text-[#0D6E66] dark:text-teal-300 tabular-nums">
                  {item.phone}
                </span>
                <a
                  href={`tel:${item.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0A2246] hover:bg-[#071A36] dark:bg-teal-600 dark:hover:bg-teal-500 rounded-full transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Appeler</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-5 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-[#0A2246] dark:text-white">
            Structures spécialisées d’écoute, de droit et de protection
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('directory')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D6E66] dark:text-teal-300 hover:text-[#095952] dark:hover:text-teal-200 transition-colors"
          >
            <span>Voir tout l’annuaire</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-stone-200/70 dark:divide-white/10 glass-card rounded-3xl px-6 sm:px-8">
          {specializedStructures.map((item) => (
            <div key={item.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                  <span className="font-medium text-[#0D6E66] dark:text-teal-300">{item.domain}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.city}</span>
                  <span aria-hidden="true">·</span>
                  <span>Vérifié le {item.lastVerifiedAt}</span>
                </div>
                <h3 className="text-base font-semibold text-[#0A2246] dark:text-white">{item.name}</h3>
                <p className="text-sm text-stone-600 dark:text-slate-300">{item.presentation}</p>
              </div>
              <div className="shrink-0 text-sm font-mono font-semibold text-[#0A2246] dark:text-teal-300 tabular-nums">
                {item.phone}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
