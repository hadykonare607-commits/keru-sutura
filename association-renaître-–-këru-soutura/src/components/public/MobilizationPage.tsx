import { Calendar, CheckCircle2, ClipboardCheck, HeartHandshake, MapPin, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { INITIAL_POLES } from '../../data/initialCatalog';
import type { ObservatorySurvey, PublicEvent } from '../../domain/types';
import { validateMobilizationInput } from '../../domain/validators';
import {
  submitAnonymousObservatoryResponse,
  submitMobilizationForm,
} from '../../services/dataService';

interface MobilizationPageProps {
  events: PublicEvent[];
  surveys: ObservatorySurvey[];
}

type MobTab = 'benevole' | 'partenaire' | 'soutenir' | 'evenements' | 'observatoire';

export function MobilizationPage({ events, surveys }: MobilizationPageProps) {
  const [activeTab, setActiveTab] = useState<MobTab>('benevole');

  const [fullNameOrOrg, setFullNameOrOrg] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [skillsOrDomain, setSkillsOrDomain] = useState('');
  const [availabilityOrProposal, setAvailabilityOrProposal] = useState('');
  const [poleInterest, setPoleInterest] = useState(INITIAL_POLES[0].id);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState('');

  const activeSurvey = surveys.find((s) => s.status === 'Active') ?? surveys[0];
  const [obsRegion, setObsRegion] = useState('Dakar');
  const [obsAgeGroup, setObsAgeGroup] = useState('25-34 ans');
  const [obsViolenceCat, setObsViolenceCat] = useState('Sensibilisation générale');
  const [obsNeedType, setObsNeedType] = useState('Information sur les droits');
  const [obsDone, setObsDone] = useState(false);
  const [obsSubmitting, setObsSubmitting] = useState(false);
  const [obsError, setObsError] = useState('');

  const switchTab = (tab: MobTab) => {
    setActiveTab(tab);
    setErrors({});
    setSubmittedId(null);
    setSubmitError('');
    setObsError('');
  };

  const handleSubmitForm = async (e: FormEvent, type: 'benevole' | 'partenaire') => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateMobilizationInput({
      submissionType: type,
      fullNameOrOrg,
      email,
      phone,
      skillsOrDomain,
      availabilityOrProposal,
      consentAccepted,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const id = await submitMobilizationForm({
        submissionType: type,
        fullNameOrOrg,
        email,
        phone,
        skillsOrDomain,
        availabilityOrProposal,
        poleInterest: type === 'benevole' ? poleInterest : undefined,
        consentAccepted,
      });
      setSubmittedId(id);
      setFullNameOrOrg('');
      setEmail('');
      setPhone('');
      setSkillsOrDomain('');
      setAvailabilityOrProposal('');
      setConsentAccepted(false);
    } catch (err) {
      console.error(err);
      setSubmitError("L'envoi n'a pas pu aboutir. Veuillez vérifier votre connexion et réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleObservatorySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeSurvey) return;
    setObsError('');
    setObsSubmitting(true);
    try {
      await submitAnonymousObservatoryResponse({
        surveyId: activeSurvey.id,
        thematic: activeSurvey.thematic,
        region: obsRegion,
        ageGroup: obsAgeGroup,
        violenceCategory: obsViolenceCat,
        needType: obsNeedType,
      });
      setObsDone(true);
    } catch (err) {
      console.error(err);
      setObsError(
        "L'enregistrement anonyme n'a pas pu aboutir pour le moment. Veuillez réessayer ultérieurement.",
      );
    } finally {
      setObsSubmitting(false);
    }
  };

  const tabs: { id: MobTab; label: string }[] = [
    { id: 'benevole', label: 'Devenir bénévole' },
    { id: 'partenaire', label: 'Devenir partenaire' },
    { id: 'soutenir', label: 'Soutenir l’association' },
    { id: 'evenements', label: 'Événements' },
    { id: 'observatoire', label: 'Questionnaire anonyme' },
  ];

  const inputClass =
    'w-full px-4 py-2.5 text-sm bg-white/75 dark:bg-[#0B172E]/80 text-stone-900 dark:text-slate-100 border border-stone-300/90 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D6E66]/25 focus:border-[#0D6E66] transition-colors';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold tracking-widest uppercase text-[#0D6E66] dark:text-teal-400">
          Mobilisation & Solidarité
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A2246] dark:text-white">
          Agir aux côtés de Renaître · Këru Soutura
        </h1>
        <p className="text-base text-stone-600 dark:text-slate-300 leading-relaxed">
          Rejoignez nos équipes bénévoles, construisez un partenariat institutionnel, participez aux
          rencontres publiques ou contribuez à nos études anonymes de prévention.
        </p>
      </div>

      {/* Tab switcher */}
      <div
        role="tablist"
        aria-label="Modes de mobilisation"
        className="flex flex-wrap gap-1.5 p-1.5 bg-stone-200/70 dark:bg-white/10 backdrop-blur-md rounded-2xl w-fit border border-white/50 dark:border-white/10"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => switchTab(tab.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white dark:bg-[#0B172E] text-[#0A2246] dark:text-white shadow-sm font-semibold'
                : 'text-stone-600 dark:text-slate-300 hover:text-[#0A2246] dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1 & 2: Volunteer or Partner Form */}
      {(activeTab === 'benevole' || activeTab === 'partenaire') && (
        <div className="glass-card rounded-3xl p-6 sm:p-9 max-w-3xl">
          {submittedId ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#0D6E66] dark:text-teal-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-semibold text-[#0A2246] dark:text-white">
                    {activeTab === 'benevole'
                      ? 'Candidature bénévole enregistrée'
                      : 'Proposition de partenariat enregistrée'}
                  </h2>
                  <p className="text-sm text-stone-600 dark:text-slate-300">
                    Merci pour votre engagement. Le Bureau exécutif et le pôle concerné
                    examineront votre message prochainement. Référence :{' '}
                    <span className="font-mono text-stone-900 dark:text-teal-300">{submittedId}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedId(null)}
                className="px-5 py-2 text-sm font-medium text-[#0A2246] dark:text-white border border-stone-300 dark:border-white/20 rounded-full hover:bg-stone-50 dark:hover:bg-white/10"
              >
                Envoyer un autre formulaire
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => handleSubmitForm(e, activeTab)}
              noValidate
              className="space-y-5"
            >
              <div className="space-y-1 pb-4 border-b border-stone-200/80 dark:border-white/10">
                <h2 className="font-display text-2xl font-semibold text-[#0A2246] dark:text-white">
                  {activeTab === 'benevole'
                    ? 'Formulaire de candidature bénévole'
                    : 'Formulaire de proposition de partenariat'}
                </h2>
                <p className="text-sm text-stone-600 dark:text-slate-300">
                  {activeTab === 'benevole'
                    ? 'Indiquez vos compétences, vos disponibilités et le pôle qui correspond à votre engagement.'
                    : 'Destiné aux institutions publiques, associations, entreprises responsables et professionnels qualifiés.'}
                </p>
              </div>

              {submitError && (
                <p role="alert" className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-sm text-red-700 dark:text-red-200">
                  {submitError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="mob-name" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                    {activeTab === 'benevole' ? 'Nom complet' : "Nom de l'organisation et contact"}
                  </label>
                  <input
                    id="mob-name"
                    type="text"
                    value={fullNameOrOrg}
                    onChange={(e) => setFullNameOrOrg(e.target.value)}
                    className={inputClass}
                  />
                  {errors.fullNameOrOrg && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.fullNameOrOrg}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="mob-email" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                    Adresse e-mail
                  </label>
                  <input
                    id="mob-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="mob-phone" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                    Téléphone <span className="text-stone-500 dark:text-slate-400 font-normal">(facultatif)</span>
                  </label>
                  <input
                    id="mob-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+221 ..."
                    className={inputClass}
                  />
                </div>

                {activeTab === 'benevole' && (
                  <div>
                    <label htmlFor="mob-pole" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                      Pôle d’intérêt
                    </label>
                    <select
                      id="mob-pole"
                      value={poleInterest}
                      onChange={(e) => setPoleInterest(e.target.value)}
                      className={inputClass}
                    >
                      {INITIAL_POLES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label htmlFor="mob-skills" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                    {activeTab === 'benevole'
                      ? 'Compétences et domaines d’expérience'
                      : "Domaine d'intervention et type de structure"}
                  </label>
                  <input
                    id="mob-skills"
                    type="text"
                    value={skillsOrDomain}
                    onChange={(e) => setSkillsOrDomain(e.target.value)}
                    placeholder={
                      activeTab === 'benevole'
                        ? 'Ex. : Travail social, droit, communication, logistique, traduction wolof...'
                        : 'Ex. : Santé communautaire, barreau, collectivités territoriales...'
                    }
                    className={inputClass}
                  />
                  {errors.skillsOrDomain && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.skillsOrDomain}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="mob-avail" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                    {activeTab === 'benevole'
                      ? 'Disponibilités et motivations'
                      : 'Objet de la collaboration envisagée'}
                  </label>
                  <textarea
                    id="mob-avail"
                    rows={3}
                    value={availabilityOrProposal}
                    onChange={(e) => setAvailabilityOrProposal(e.target.value)}
                    className={inputClass}
                  />
                  {errors.availabilityOrProposal && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.availabilityOrProposal}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-stone-300 text-[#0A2246] focus:ring-[#0A2246]"
                  />
                  <span className="text-sm text-stone-700 dark:text-slate-300">
                    J’accepte que ces informations soient enregistrées par l’Association Renaître dans
                    le cadre exclusif de l’étude de ma demande.
                  </span>
                </label>
                {errors.consentAccepted && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.consentAccepted}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 text-sm font-semibold text-white bg-[#0A2246] hover:bg-[#071A36] dark:bg-teal-600 dark:hover:bg-teal-500 disabled:opacity-60 rounded-full transition-colors"
              >
                {submitting
                  ? 'Envoi en cours...'
                  : activeTab === 'benevole'
                    ? 'Envoyer ma candidature bénévole'
                    : 'Envoyer la proposition de partenariat'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Tab 3: Support */}
      {activeTab === 'soutenir' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card rounded-3xl p-7 space-y-3">
            <HeartHandshake className="w-6 h-6 text-[#0D6E66] dark:text-teal-300" />
            <h2 className="text-lg font-semibold text-[#0A2246] dark:text-white">Contributions financières & dons</h2>
            <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              Les dons, cotisations et contributions volontaires financent exclusivement l’impression
              des guides pédagogiques, les actions de terrain et la logistique d’accueil. Chaque
              mouvement est enregistré par la Trésorerie avec justificatif.
            </p>
            <p className="text-xs font-mono text-stone-700 dark:text-teal-300 pt-2">
              Trésorerie : tresorerie@renaitre-senegal.org
            </p>
          </div>

          <div className="glass-card rounded-3xl p-7 space-y-3">
            <Users className="w-6 h-6 text-[#0A2246] dark:text-sky-300" />
            <h2 className="text-lg font-semibold text-[#0A2246] dark:text-white">Mise à disposition de salles & expertise</h2>
            <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              Collectivités, établissements scolaires et professionnels peuvent soutenir nos ateliers
              par le prêt d’espaces communautaires ou des interventions bénévoles encadrées.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-7 space-y-3">
            <ClipboardCheck className="w-6 h-6 text-[#C58B2A] dark:text-amber-300" />
            <h2 className="text-lg font-semibold text-[#0A2246] dark:text-white">Transparence & redevabilité</h2>
            <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              L’Association Renaître publie chaque année le bilan de ses actions de sensibilisation
              et soumet sa gestion financière au contrôle statutaire du Bureau exécutif.
            </p>
          </div>
        </div>
      )}

      {/* Tab 4: Events */}
      {activeTab === 'evenements' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((evt) => (
            <article
              key={evt.id}
              className="glass-card hover:-translate-y-1 transition-all duration-200 rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-[#0D6E66] dark:text-teal-300" />
                <span>{evt.date}</span>
                <span aria-hidden="true">·</span>
                <span>{evt.time}</span>
                <span aria-hidden="true">·</span>
                <span>{evt.eventType}</span>
              </div>
              <h2 className="text-lg font-semibold text-[#0A2246] dark:text-white">{evt.title}</h2>
              <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">{evt.description}</p>
              <p className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400 pt-3 border-t border-stone-200/70 dark:border-white/10">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{evt.location}</span>
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Tab 5: Anonymous Observatory Survey */}
      {activeTab === 'observatoire' && (
        <div className="glass-card rounded-3xl p-6 sm:p-9 max-w-3xl space-y-6">
          <div className="space-y-2 border-b border-stone-200/80 dark:border-white/10 pb-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0D6E66] dark:text-teal-400">
              Observatoire des violences · Participation anonyme
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#0A2246] dark:text-white">
              {activeSurvey ? activeSurvey.title : 'Questionnaire citoyen anonyme'}
            </h2>
            <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              Ce questionnaire ne collecte aucun nom, numéro de téléphone ni adresse e-mail. Les
              réponses servent uniquement à orienter nos campagnes de sensibilisation et restent
              strictement séparées des demandes d’orientation.
            </p>
          </div>

          {obsDone ? (
            <div className="space-y-3">
              <p className="flex items-center gap-2 text-base font-semibold text-[#0D6E66] dark:text-teal-300">
                <CheckCircle2 className="w-5 h-5" />
                <span>Contribution statistique anonyme enregistrée. Merci.</span>
              </p>
              <button
                type="button"
                onClick={() => setObsDone(false)}
                className="text-sm font-medium text-[#0A2246] dark:text-amber-300 underline"
              >
                Soumettre une autre observation anonyme
              </button>
            </div>
          ) : (
            <form onSubmit={handleObservatorySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {obsError && (
                <p role="alert" className="sm:col-span-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-sm text-red-700 dark:text-red-200">
                  {obsError}
                </p>
              )}
              <div>
                <label htmlFor="obs-region" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                  Région (Sénégal)
                </label>
                <select
                  id="obs-region"
                  value={obsRegion}
                  onChange={(e) => setObsRegion(e.target.value)}
                  className={inputClass}
                >
                  <option value="Dakar">Dakar</option>
                  <option value="Thiès">Thiès</option>
                  <option value="Diourbel">Diourbel</option>
                  <option value="Saint-Louis">Saint-Louis</option>
                  <option value="Kaolack">Kaolack</option>
                  <option value="Ziguinchor">Ziguinchor</option>
                  <option value="Autre région">Autre région</option>
                </select>
              </div>

              <div>
                <label htmlFor="obs-age" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                  Tranche d’âge
                </label>
                <select
                  id="obs-age"
                  value={obsAgeGroup}
                  onChange={(e) => setObsAgeGroup(e.target.value)}
                  className={inputClass}
                >
                  <option value="18-24 ans">18 à 24 ans</option>
                  <option value="25-34 ans">25 à 34 ans</option>
                  <option value="35-49 ans">35 à 49 ans</option>
                  <option value="50 ans et plus">50 ans et plus</option>
                  <option value="Non précisé">Ne souhaite pas préciser</option>
                </select>
              </div>

              <div>
                <label htmlFor="obs-cat" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                  Thématique prioritaire à sensibiliser
                </label>
                <select
                  id="obs-cat"
                  value={obsViolenceCat}
                  onChange={(e) => setObsViolenceCat(e.target.value)}
                  className={inputClass}
                >
                  <option value="Sensibilisation générale">Sensibilisation générale</option>
                  <option value="Violences psychologiques">Violences psychologiques</option>
                  <option value="Violences économiques">Violences économiques</option>
                  <option value="Violences numériques">Violences numériques</option>
                  <option value="Violences physiques">Violences physiques</option>
                </select>
              </div>

              <div>
                <label htmlFor="obs-need" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                  Besoin d’information principal observé
                </label>
                <select
                  id="obs-need"
                  value={obsNeedType}
                  onChange={(e) => setObsNeedType(e.target.value)}
                  className={inputClass}
                >
                  <option value="Information sur les droits">Information sur les droits</option>
                  <option value="Connaissance des numéros d’aide">Connaissance des numéros d’aide</option>
                  <option value="Accompagnement psychosocial">Accompagnement psychosocial</option>
                  <option value="Ateliers communautaires">Ateliers communautaires</option>
                </select>
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={obsSubmitting}
                  className="px-7 py-3 text-sm font-semibold text-white bg-[#0D6E66] hover:bg-[#095952] dark:bg-teal-600 dark:hover:bg-teal-500 rounded-full shadow-sm shadow-[#0D6E66]/20 transition-colors"
                >
                  {obsSubmitting ? 'Enregistrement...' : 'Envoyer ma réponse anonyme'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
