import { AlertTriangle, CheckCircle2, Lock, PhoneCall } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { OrientationRequest } from '../../domain/types';
import { validateOrientationInput } from '../../domain/validators';
import { submitOrientationRequest } from '../../services/dataService';
import type { PublicRoute } from './PublicHeader';

interface OrientationPageProps {
  onNavigate: (route: PublicRoute) => void;
}

export function OrientationPage({ onNavigate }: OrientationPageProps) {
  const [pseudonym, setPseudonym] = useState('');
  const [contactChannel, setContactChannel] =
    useState<OrientationRequest['contactChannel']>('Téléphone');
  const [contactValue, setContactValue] = useState('');
  const [aidType, setAidType] = useState<OrientationRequest['aidType']>('Écoute et soutien moral');
  const [contactPreference, setContactPreference] =
    useState<OrientationRequest['contactPreference']>('Indifférent');
  const [shortNote, setShortNote] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateOrientationInput({
      pseudonym,
      contactChannel,
      contactValue,
      aidType,
      contactPreference,
      shortNote,
      consentAccepted,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const result = await submitOrientationRequest({
        pseudonym,
        contactChannel,
        contactValue,
        aidType,
        contactPreference,
        shortNote,
        consentAccepted,
      });
      setSubmittedRef(result.referenceCode);
    } catch (err) {
      console.error(err);
      setSubmitError(
        "L'enregistrement sécurisé n'a pas abouti pour le moment. Vous pouvez réessayer ou consulter directement la page Urgences Sénégal.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setPseudonym('');
    setContactChannel('Téléphone');
    setContactValue('');
    setAidType('Écoute et soutien moral');
    setContactPreference('Indifférent');
    setShortNote('');
    setConsentAccepted(false);
    setErrors({});
    setSubmitError('');
    setSubmittedRef(null);
  };

  const inputClass =
    'w-full px-4 py-2.5 text-sm bg-white/75 dark:bg-[#0B172E]/80 text-stone-900 dark:text-slate-100 border border-stone-300/90 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D6E66]/25 focus:border-[#0D6E66] dark:focus:border-teal-400 transition-colors';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-semibold tracking-widest uppercase text-[#0D6E66] dark:text-teal-400">
          Espace confidentiel · Këru Soutura
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A2246] dark:text-white">
          Demander une orientation confidentielle
        </h1>
        <p className="text-base text-stone-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          Vous n’avez pas à fournir votre identité complète ni à raconter de détails intimes. Ce
          formulaire sert uniquement à permettre à une personne habilitée de l’association de vous
          orienter vers la structure adaptée.
        </p>
      </div>

      {/* Mandatory non-emergency / non-medical / non-legal notice */}
      <div className="bg-amber-50/90 dark:bg-amber-950/35 backdrop-blur-lg border border-amber-200/90 dark:border-amber-500/30 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-800 dark:text-amber-300 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-950 dark:text-amber-100 space-y-1">
            <p className="font-semibold">
              Information importante : Renaître n’est pas un service d’urgence, médical ou juridique.
            </p>
            <p className="text-amber-900 dark:text-amber-200/90">
              En cas de danger immédiat ou de besoin médical urgent au Sénégal, appelez sans attendre
              la Police (17), la Gendarmerie (800 00 20 20) ou le SAMU (1515).
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('urgences')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-amber-950 dark:text-amber-100 bg-white dark:bg-white/10 border border-amber-300 dark:border-amber-400/35 rounded-full hover:bg-amber-100/60 dark:hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Voir les urgences Sénégal</span>
        </button>
      </div>

      {submittedRef ? (
        <div
          data-testid="orientation-confirmation"
          className="glass-card rounded-3xl p-8 space-y-6"
        >
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-7 h-7 text-[#0D6E66] dark:text-teal-400 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-semibold text-[#0A2246] dark:text-white">
                Votre demande a bien été enregistrée
              </h2>
              <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                Seuls les membres expressément habilités à l’écoute et à l’orientation peuvent
                consulter cette demande. Conservez votre identifiant de suivi ci-dessous :
              </p>
            </div>
          </div>

          <div className="bg-[#FAF8F5]/80 dark:bg-white/5 border border-stone-200/80 dark:border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-stone-500 dark:text-slate-400">Identifiant de demande</p>
              <p className="font-mono text-2xl font-semibold text-[#0A2246] dark:text-teal-300 tabular-nums">
                {submittedRef}
              </p>
            </div>
            <div className="text-xs text-stone-600 dark:text-slate-300 space-y-1">
              <p>Statut initial : Nouvelle demande</p>
              <p>Traitement protégé · Accès restreint</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0A2246] dark:bg-teal-600 rounded-full hover:bg-[#071A36] dark:hover:bg-teal-500 transition-colors"
            >
              Consulter l’annuaire des structures
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-2.5 text-sm font-medium text-stone-700 dark:text-slate-200 bg-white/80 dark:bg-white/10 border border-stone-300 dark:border-white/15 rounded-full hover:bg-stone-50 dark:hover:bg-white/15 transition-colors"
            >
              Faire une autre demande
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="glass-card rounded-3xl p-6 sm:p-9 space-y-6"
        >
          <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400 pb-4 border-b border-stone-200/80 dark:border-white/10">
            <Lock className="w-4 h-4 text-[#0D6E66] dark:text-teal-400" />
            <span>
              Collecte minimale conforme aux principes de protection des données personnelles (CDP Sénégal).
            </span>
          </div>

          {submitError && (
            <div role="alert" className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/30 text-sm text-red-800 dark:text-red-200">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="ori-pseudonym" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                Nom ou pseudonyme <span className="text-stone-500 dark:text-slate-400 font-normal">(facultatif)</span>
              </label>
              <input
                id="ori-pseudonym"
                type="text"
                value={pseudonym}
                onChange={(e) => setPseudonym(e.target.value)}
                maxLength={80}
                placeholder="Ex. : Awa, ou laisser vide"
                className={inputClass}
              />
              {errors.pseudonym && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.pseudonym}</p>}
            </div>

            <div>
              <label htmlFor="ori-aid-type" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                Type général d’aide recherchée
              </label>
              <select
                id="ori-aid-type"
                value={aidType}
                onChange={(e) => setAidType(e.target.value as OrientationRequest['aidType'])}
                className={inputClass}
              >
                <option value="Écoute et soutien moral">Écoute et soutien moral</option>
                <option value="Orientation sociale">Orientation sociale</option>
                <option value="Information sur les droits">Information sur les droits</option>
                <option value="Protection et mise à l'abri">Protection et mise à l’abri</option>
                <option value="Accompagnement médical">Accompagnement médical</option>
                <option value="Autre besoin">Autre besoin</option>
              </select>
              {errors.aidType && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.aidType}</p>}
            </div>

            <div>
              <label htmlFor="ori-channel" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                Moyen de contact souhaité
              </label>
              <select
                id="ori-channel"
                value={contactChannel}
                onChange={(e) =>
                  setContactChannel(e.target.value as OrientationRequest['contactChannel'])
                }
                className={inputClass}
              >
                <option value="Téléphone">Téléphone</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Email">Email</option>
                <option value="Point relais">Point relais physique</option>
                <option value="Sans contact direct">Sans contact direct (enregistrement seul)</option>
              </select>
            </div>

            <div>
              <label htmlFor="ori-contact-value" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                Coordonnée de contact{' '}
                <span className="text-stone-500 dark:text-slate-400 font-normal">
                  {contactChannel === 'Sans contact direct' || contactChannel === 'Point relais'
                    ? '(facultatif)'
                    : '(numéro ou e-mail sûr)'}
                </span>
              </label>
              <input
                id="ori-contact-value"
                type="text"
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                maxLength={120}
                placeholder={
                  contactChannel === 'Email'
                    ? 'Ex. : adresse@exemple.sn'
                    : contactChannel === 'Sans contact direct'
                      ? 'Non requis'
                      : 'Ex. : +221 77 ...'
                }
                className={inputClass}
              />
              {errors.contactValue && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.contactValue}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ori-pref" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                Préférence de contact et moment sûr
              </label>
              <select
                id="ori-pref"
                value={contactPreference}
                onChange={(e) =>
                  setContactPreference(e.target.value as OrientationRequest['contactPreference'])
                }
                className={inputClass}
              >
                <option value="Indifférent">Indifférent</option>
                <option value="Matin (9h-12h)">Matin (9h à 12h)</option>
                <option value="Après-midi (14h-18h)">Après-midi (14h à 18h)</option>
                <option value="Message écrit uniquement">Message écrit uniquement (discret)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ori-note" className="block text-sm font-medium text-stone-800 dark:text-slate-200 mb-1.5">
                Précision brève <span className="text-stone-500 dark:text-slate-400 font-normal">(facultatif, sans détails intimes)</span>
              </label>
              <textarea
                id="ori-note"
                rows={3}
                value={shortNote}
                onChange={(e) => setShortNote(e.target.value)}
                maxLength={500}
                placeholder="Ex. : Ville ou quartier souhaité pour l’orientation, langue préférée (français / wolof)..."
                className={inputClass}
              />
              {errors.shortNote && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.shortNote}</p>}
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-stone-300 text-[#0D6E66] focus:ring-[#0D6E66]"
              />
              <span className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
                J’accepte que ces informations minimales soient traitées de façon confidentielle par
                les membres habilités de l’Association Renaître uniquement afin de me proposer une
                orientation adaptée.
              </span>
            </label>
            {errors.consentAccepted && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.consentAccepted}</p>
            )}
          </div>

          <div className="pt-5 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="text-xs text-stone-600 dark:text-slate-300 hover:text-[#0A2246] dark:hover:text-white underline"
            >
              En savoir plus sur la confidentialité et vos droits (CDP)
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="px-7 py-3 text-sm font-semibold text-white bg-[#0D6E66] hover:bg-[#095952] dark:bg-teal-600 dark:hover:bg-teal-500 disabled:opacity-60 rounded-full shadow-md shadow-[#0D6E66]/20 transition-all duration-200"
            >
              {submitting ? 'Enregistrement sécurisé...' : 'Envoyer ma demande d’orientation'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
