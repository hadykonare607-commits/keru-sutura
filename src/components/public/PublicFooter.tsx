import type { PublicRoute } from './PublicHeader';
import { LOGO_URL } from './PublicHeader';

interface PublicFooterProps {
  onNavigate: (route: PublicRoute) => void;
}

export function PublicFooter({ onNavigate }: PublicFooterProps) {
  return (
    <footer className="bg-[#071A36] dark:bg-[#040914] text-stone-200 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src={LOGO_URL}
                alt="Association Renaître"
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full object-cover bg-white p-0.5 ring-2 ring-white/15"
              />
              <div>
                <p className="font-display text-lg font-semibold text-white tracking-tight">
                  Association Renaître · Këru Soutura
                </p>
                <p className="text-xs text-[#E3B562]">Le lieu sûr pour se relever</p>
              </div>
            </div>
            <p className="text-sm text-stone-300 leading-relaxed max-w-md">
              Association à vocation humanitaire et sociale dédiée à la protection, l’écoute,
              la sensibilisation et l’orientation confidentielle des personnes confrontées aux
              violences au Sénégal.
            </p>
            <p className="text-xs text-stone-400 leading-relaxed">
              Siège opérationnel : Dakar, Sénégal · Contact institutionnel : contact@renaitre-senegal.org
            </p>
          </div>

          <div className="md:col-span-3 space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-stone-400">
              Accès rapide
            </h3>
            <ul className="space-y-2.5 text-sm text-stone-200">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('orientation')}
                  className="hover:text-white transition-colors underline-offset-4 hover:underline"
                >
                  Demander une orientation
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('urgences')}
                  className="hover:text-white transition-colors underline-offset-4 hover:underline"
                >
                  Numéros d’urgence Sénégal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('directory')}
                  className="hover:text-white transition-colors underline-offset-4 hover:underline"
                >
                  Annuaire des structures
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('resources')}
                  className="hover:text-white transition-colors underline-offset-4 hover:underline"
                >
                  Centre de ressources
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-stone-400">
              Gouvernance & Confidentialité
            </h3>
            <ul className="space-y-2.5 text-sm text-stone-200">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('mobilize')}
                  className="hover:text-white transition-colors underline-offset-4 hover:underline"
                >
                  Devenir bénévole ou partenaire
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="hover:text-white transition-colors underline-offset-4 hover:underline"
                >
                  Protection des données (CDP Sénégal)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('backoffice')}
                  className="hover:text-white transition-colors underline-offset-4 hover:underline"
                >
                  Accès Back-Office membres autorisés
                </button>
              </li>
            </ul>
            <p className="text-xs text-stone-400 pt-2 leading-relaxed">
              En cas de danger immédiat, contactez la Police (17), la Gendarmerie (800 00 20 20) ou le SAMU (1515).
            </p>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-400">
          <p>© {new Date().getFullYear()} Association Renaître · Këru Soutura. Tous droits réservés.</p>
          <p>Dignité humaine · Solidarité · Confidentialité</p>
        </div>
      </div>
    </footer>
  );
}
