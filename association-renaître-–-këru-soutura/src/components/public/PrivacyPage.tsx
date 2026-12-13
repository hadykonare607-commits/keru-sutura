import { Lock, ShieldCheck } from 'lucide-react';

export function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-semibold tracking-widest uppercase text-[#0D6E66] dark:text-teal-400">
          Conformité CDP Sénégal & Sécurité
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A2246] dark:text-white">
          Politique de confidentialité et protection des données
        </h1>
        <p className="text-base text-stone-600 dark:text-slate-300 leading-relaxed">
          La plateforme numérique de l’Association Renaître (Këru Soutura) est conçue selon les
          principes de minimisation des données, de sécurité renforcée et de respect de la législation
          sénégalaise sur la protection des données à caractère personnel (CDP).
        </p>
      </div>

      <div className="glass-card rounded-3xl divide-y divide-stone-200/70 dark:divide-white/10 px-6 sm:px-9">
        <section className="py-7 space-y-2">
          <h2 className="text-lg font-semibold text-[#0A2246] dark:text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#0D6E66] dark:text-teal-300" />
            <span>01. Minimisation stricte des informations collectées</span>
          </h2>
          <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            Lors d’une demande d’orientation, vous n’êtes jamais contraint(e) de révéler votre
            identité civile complète ni de décrire des faits intimes. Un pseudonyme et un moyen de
            contact sûr suffisent.
          </p>
        </section>

        <section className="py-7 space-y-2">
          <h2 className="text-lg font-semibold text-[#0A2246] dark:text-white">
            02. Contrôle d’accès et cloisonnement des dossiers
          </h2>
          <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            Les demandes d’orientation sont inaccessibles au public, aux bénévoles, aux membres
            ordinaires, à la trésorerie et aux responsables de pôles non habilités. Seuls les
            membres expressément désignés du Bureau exécutif et du Pôle Accompagnement peuvent y
            accéder, et chaque action est journalisée.
          </p>
        </section>

        <section className="py-7 space-y-2">
          <h2 className="text-lg font-semibold text-[#0A2246] dark:text-white">
            03. Séparation totale avec l’Observatoire statistique
          </h2>
          <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            Aucune donnée identifiante issue des demandes individuelles n’est intégrée aux études
            ou tableaux publics de l’Observatoire. Les enquêtes publiques sont anonymes par
            conception.
          </p>
        </section>

        <section className="py-7 space-y-2">
          <h2 className="text-lg font-semibold text-[#0A2246] dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0D6E66] dark:text-teal-300" />
            <span>04. Conservation limitée et droit à la suppression</span>
          </h2>
          <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            Les demandes d’orientation clôturées ont vocation à être anonymisées ou supprimées à
            l’issue du délai de suivi administratif nécessaire. Toute personne peut demander la
            suppression de ses coordonnées en écrivant à{' '}
            <span className="font-mono text-stone-800 dark:text-teal-300">dpo@renaitre-senegal.org</span>.
          </p>
        </section>
      </div>
    </div>
  );
}
