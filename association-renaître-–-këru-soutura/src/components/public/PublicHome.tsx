import {
  ArrowRight,
  BookOpen,
  HeartHandshake,
  MapPin,
  Moon,
  PhoneCall,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { VIOLENCE_FORMS } from '../../data/initialCatalog';
import type { LanguageCode, PublicEvent, ResourceArticle } from '../../domain/types';
import type { TranslationBundle } from '../../i18n/translations';
import { HeroSanctuary3D } from './HeroSanctuary3D';
import { LOGO_URL, type PublicRoute } from './PublicHeader';

interface PublicHomeProps {
  t: TranslationBundle;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  largeText: boolean;
  onToggleLargeText: () => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  resources: ResourceArticle[];
  events: PublicEvent[];
  onNavigate: (route: PublicRoute) => void;
  onOpenArticle: (article: ResourceArticle) => void;
}

const MONTHS_FR = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

function formatDateParts(isoDate: string): { day: string; month: string } {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return { day: '--', month: '' };
  const monthIdx = Number(parts[1]) - 1;
  return {
    day: parts[2],
    month: MONTHS_FR[monthIdx] ?? parts[1],
  };
}

export function PublicHome({
  t,
  language,
  onChangeLanguage,
  largeText,
  onToggleLargeText,
  highContrast,
  onToggleHighContrast,
  darkMode,
  onToggleDarkMode,
  resources,
  events,
  onNavigate,
  onOpenArticle,
}: PublicHomeProps) {
  const featuredResources = resources.slice(0, 3);
  const upcomingEvents = events.slice(0, 3);

  return (
    <div className="relative overflow-hidden bg-[#FAF8F5] dark:bg-[#060D1B] transition-colors duration-300">
      {/* Ambient Floating Atmospheric Glass Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="animate-float-slow absolute -top-24 -left-24 w-96 h-96 rounded-full bg-teal-400/12 dark:bg-teal-400/10 blur-3xl" />
        <div className="animate-float-reverse absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-amber-300/14 dark:bg-amber-400/8 blur-3xl" />
      </div>

      {/* Section 1: 3D & Glassmorphism Hero */}
      <section className="relative z-10 border-b border-stone-200/70 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-12 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="inline-flex items-center gap-3 w-fit pr-4 pl-1.5 py-1.5 rounded-full glass-card text-sm">
                <img
                  src={LOGO_URL}
                  alt="Emblème Renaître"
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-full object-cover ring-1 ring-stone-200 dark:ring-white/20 bg-white shrink-0"
                />
                <span className="font-medium text-stone-700 dark:text-slate-200">
                  {t.tagline}
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold leading-[1.06] tracking-[-0.025em] text-[#0A2246] dark:text-white">
                {t.heroMessage}
              </h1>

              <p className="text-base sm:text-lg text-stone-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {t.heroSub}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('orientation')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-white bg-[#0D6E66] hover:bg-[#095952] dark:bg-teal-600 dark:hover:bg-teal-500 rounded-full shadow-lg shadow-[#0D6E66]/25 transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <span>{t.ctaOrientation}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('urgences')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0A2246] dark:text-white glass-card hover:-translate-y-0.5 rounded-full transition-all duration-200 whitespace-nowrap"
                >
                  <PhoneCall className="w-4 h-4 text-[#C58B2A] dark:text-amber-300" />
                  <span>{t.ctaEmergency}</span>
                </button>
              </div>

              {/* Floating Frosted Glass Trust Highlights */}
              <div className="grid grid-cols-2 gap-3 pt-2 max-w-lg">
                <div className="glass-card rounded-2xl p-4 animate-float-gentle">
                  <p className="font-display text-xl font-semibold text-[#0A2246] dark:text-white tabular-nums">
                    100% Anonyme
                  </p>
                  <p className="text-xs text-stone-600 dark:text-slate-300 mt-1">
                    Sans création de compte ni trace publique
                  </p>
                </div>
                <div
                  className="glass-card rounded-2xl p-4 animate-float-gentle"
                  style={{ animationDelay: '1.2s' }}
                >
                  <p className="font-display text-xl font-semibold text-[#0D6E66] dark:text-teal-300 tabular-nums">
                    6 Pôles Actifs
                  </p>
                  <p className="text-xs text-stone-600 dark:text-slate-300 mt-1">
                    Écoute, prévention, juridique et abri vérifié
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroSanctuary3D darkMode={darkMode} />
            </div>
          </div>

          {/* Floating Glass Operational Emergency, Language & Night Mode Dock */}
          <div className="mt-10 rounded-2xl px-4 sm:px-6 py-3.5 bg-[#0A2246]/92 dark:bg-[#0D1A33]/85 backdrop-blur-xl border border-white/15 text-stone-100 shadow-xl shadow-[#0A2246]/15 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 text-[13px]">
            <div className="flex flex-wrap xl:flex-nowrap items-center gap-x-2.5 gap-y-1.5 text-stone-200 whitespace-nowrap">
              <span className="font-semibold text-[#E3B562]">Urgences Sénégal :</span>
              <span className="tabular-nums font-medium text-white">Police 17</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span className="tabular-nums font-medium text-white">Gendarmerie 800 00 20 20</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span className="tabular-nums font-medium text-white">SAMU 1515</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span className="tabular-nums font-medium text-white">Ginddi 116</span>
            </div>

            <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
              <div
                role="group"
                aria-label="Choix de la langue"
                className="inline-flex items-center p-1 bg-white/10 rounded-xl"
              >
                {(['fr', 'wo', 'en'] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLanguage(code)}
                    className={`px-2 py-1 text-xs font-semibold rounded-lg transition-colors uppercase ${
                      language === code
                        ? 'bg-white text-[#0A2246] shadow-sm'
                        : 'text-stone-200 hover:text-white'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-pressed={darkMode}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                  darkMode
                    ? 'bg-amber-400/20 text-amber-200 border-amber-300/40'
                    : 'bg-white/5 text-stone-200 border-white/15 hover:bg-white/10'
                }`}
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{darkMode ? 'Mode jour' : 'Mode nuit'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleLargeText}
                aria-pressed={largeText}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                  largeText
                    ? 'bg-[#0D6E66] text-white border-[#0D6E66]'
                    : 'bg-white/5 text-stone-200 border-white/15 hover:bg-white/10'
                }`}
              >
                Texte agrandi
              </button>

              <button
                type="button"
                onClick={onToggleHighContrast}
                aria-pressed={highContrast}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                  highContrast
                    ? 'bg-[#0D6E66] text-white border-[#0D6E66]'
                    : 'bg-white/5 text-stone-200 border-white/15 hover:bg-white/10'
                }`}
              >
                Contraste élevé
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Floating Glass Mission Cards */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#0D6E66] dark:text-teal-400">
              Notre mission et nos engagements
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A2246] dark:text-white leading-tight">
              Protéger, écouter et orienter avec humanité
            </h2>
            <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              Chaque action de l’association repose sur la confidentialité, le respect absolu de la
              personne et l’orientation vers les services compétents.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                num: '01',
                title: 'Libération de la parole et accueil sûr',
                desc: 'Offrir un espace bienveillant, sans jugement ni pression, permettant à chaque personne de s’exprimer à son rythme et selon ses besoins.',
              },
              {
                num: '02',
                title: 'Orientation vers les structures compétentes',
                desc: 'Mettre en relation de manière sécurisée avec des structures médicales, sociales, psychologiques et juridiques vérifiées au Sénégal.',
              },
              {
                num: '03',
                title: 'Prévention et sensibilisation durable',
                desc: 'Informer le grand public sur toutes les formes de violences, les droits fondamentaux et les mécanismes de protection existants.',
              },
              {
                num: '04',
                title: 'Dignité humaine et protection des données',
                desc: 'Minimiser strictement la collecte d’informations personnelles et respecter les principes de confidentialité applicables au Sénégal (CDP).',
              },
            ].map((item, idx) => (
              <div
                key={item.num}
                className={`glass-card rounded-3xl p-7 space-y-3 hover:-translate-y-1.5 transition-all duration-300 ${
                  idx % 2 === 1 ? 'sm:translate-y-3' : ''
                }`}
              >
                <span className="font-display text-2xl font-semibold text-[#C58B2A] dark:text-amber-300 tabular-nums block">
                  {item.num}
                </span>
                <h3 className="text-base font-semibold text-[#0A2246] dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Comprendre les formes de violences (Deep Glass Sanctuary Band) */}
      <section className="relative z-10 overflow-hidden bg-[#0A2246] dark:bg-[#040B18] text-white py-20 border-y border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-10 w-96 h-96 rounded-full bg-teal-400/20 blur-3xl animate-float-slow"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#E3B562]">
              Sensibilisation et repères
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
              Reconnaître les différentes formes de violences
            </h2>
            <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
              La violence prend des visages multiples. Nommer une situation est souvent le premier pas
              vers la protection et le rétablissement de ses droits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {VIOLENCE_FORMS.map((form, idx) => (
              <article
                key={form.id}
                className="p-7 rounded-3xl bg-white/[0.06] hover:bg-white/[0.11] backdrop-blur-xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] space-y-3 transition-all duration-300 hover:-translate-y-1"
              >
                <p className="text-xs font-mono text-[#E3B562] tabular-nums">
                  0{idx + 1}
                </p>
                <h3 className="text-lg font-semibold text-white">{form.title}</h3>
                <p className="text-sm text-stone-300 leading-relaxed">{form.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Ressources & Campagnes récentes (Non-Human Glass & Botanical Imagery) */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#0D6E66] dark:text-teal-400">
              Centre de ressources
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A2246] dark:text-white">
              Guides pratiques, droits et campagnes
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('resources')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A2246] dark:text-teal-300 hover:text-[#0D6E66] dark:hover:text-teal-200 transition-colors whitespace-nowrap"
          >
            <span>Consulter toutes les ressources</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="group lg:col-span-5 rounded-3xl overflow-hidden glass-card flex flex-col">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 dark:bg-slate-800">
              <img
                src="/src/assets/images/resources_glass_sanctuary_1797118969124.jpg"
                alt="Livres et arches en verre symbolisant la connaissance des droits et la protection"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                  <span className="font-medium text-[#0D6E66] dark:text-teal-300">
                    Annuaire national vérifié
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Sénégal</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#0A2246] dark:text-white">
                  Trouver une structure d’écoute, médicale ou juridique
                </h3>
                <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                  Consultez notre répertoire des services publics, associations spécialisées et
                  centres d’accompagnement vérifiés régulièrement.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('directory')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D6E66] dark:text-teal-300 hover:text-[#095952] dark:hover:text-teal-200 transition-colors w-fit"
              >
                <BookOpen className="w-4 h-4" />
                <span>Explorer l’annuaire vérifié</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between divide-y divide-stone-200/70 dark:divide-white/10 glass-card rounded-3xl p-4 sm:p-6">
            {featuredResources.map((article) => (
              <div
                key={article.id}
                className="p-4 sm:p-5 rounded-2xl hover:bg-white/60 dark:hover:bg-white/[0.05] transition-colors space-y-2.5"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                  <span className="font-semibold text-[#0D6E66] dark:text-teal-300">
                    {article.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{article.publishedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.author}</span>
                </div>
                <h3 className="text-lg font-semibold text-[#0A2246] dark:text-white">
                  {article.title}
                </h3>
                <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                  {article.summary}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenArticle(article)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2246] dark:text-amber-300 hover:text-[#0D6E66] dark:hover:text-teal-300 transition-colors pt-1"
                >
                  <span>Lire la fiche complète</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Événements & Mobilisation */}
      <section className="relative z-10 border-t border-stone-200/70 dark:border-white/10 bg-white/40 dark:bg-[#081226]/70 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#0D6E66] dark:text-teal-400">
                  Prochains rendez-vous
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A2246] dark:text-white">
                  Agenda des actions et rencontres
                </h2>
              </div>

              <div className="space-y-3.5">
                {upcomingEvents.map((evt) => {
                  const dateParts = formatDateParts(evt.date);
                  return (
                    <div
                      key={evt.id}
                      className="flex items-start gap-4 p-4 rounded-2xl glass-card hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <div className="w-14 h-14 rounded-xl bg-white/90 dark:bg-white/10 border border-stone-200/80 dark:border-white/15 flex flex-col items-center justify-center shrink-0 tabular-nums">
                        <span className="text-lg font-bold leading-none text-[#0A2246] dark:text-white">
                          {dateParts.day}
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E66] dark:text-teal-300 mt-1">
                          {dateParts.month}
                        </span>
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400 tabular-nums">
                          <span>{evt.time}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-stone-700 dark:text-slate-200">
                            {evt.eventType}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-[#0A2246] dark:text-white">
                          {evt.title}
                        </h3>
                        <p className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-slate-300">
                          <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>{evt.location}</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('mobilize')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A2246] dark:text-teal-300 hover:text-[#0D6E66] dark:hover:text-teal-200 transition-colors w-fit"
            >
              <span>Voir tout l’agenda et participer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="group lg:col-span-6 rounded-3xl overflow-hidden glass-card flex flex-col">
            <div className="aspect-[16/9] overflow-hidden bg-stone-100 dark:bg-slate-800">
              <img
                src="/src/assets/images/solidarity_hands_bloom_1797115985641.jpg"
                alt="Cour ensoleillée avec plantes vertes symbolisant la sérénité et le renouveau"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0D6E66] dark:text-teal-300">
                  <HeartHandshake className="w-4 h-4" />
                  <span>Rejoindre ou soutenir Këru Soutura</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0A2246] dark:text-white">
                  Agir ensemble pour la dignité humaine
                </h3>
                <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                  Devenez bénévole au sein de nos 6 pôles opérationnels, proposez un partenariat
                  institutionnel ou contribuez aux campagnes de sensibilisation et d’orientation.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('mobilize')}
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#0A2246] hover:bg-[#071A36] dark:bg-teal-600 dark:hover:bg-teal-500 rounded-full transition-all duration-200 hover:-translate-y-0.5"
                >
                  Rejoindre l’association
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="inline-flex items-center gap-1.5 px-5 py-3 text-sm font-medium text-stone-700 dark:text-slate-200 bg-white/80 dark:bg-white/10 border border-stone-300/80 dark:border-white/15 hover:bg-white dark:hover:bg-white/15 rounded-full transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#0D6E66] dark:text-teal-300" />
                  <span>Charte éthique & CDP</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
