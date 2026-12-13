import { ArrowLeft, ArrowRight, Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ResourceArticle } from '../../domain/types';

interface ResourcesPageProps {
  resources: ResourceArticle[];
  selectedArticle: ResourceArticle | null;
  onSelectArticle: (article: ResourceArticle | null) => void;
}

export function ResourcesPage({
  resources,
  selectedArticle,
  onSelectArticle,
}: ResourcesPageProps) {
  const [categoryFilter, setCategoryFilter] = useState('Toutes');
  const [searchQuery, setSearchQuery] = useState('');

  const publishedResources = useMemo(
    () => resources.filter((r) => r.status === 'publié'),
    [resources],
  );

  const categories = [
    'Toutes',
    'Article pédagogique',
    'Guide pratique',
    "Fiche d'information",
    'Droits fondamentaux',
    'Campagne de prévention',
  ];

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedResources.filter((r) => {
      const catOk = categoryFilter === 'Toutes' || r.category === categoryFilter;
      const textOk =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.content.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [publishedResources, categoryFilter, searchQuery]);

  const handleDownloadFiche = (article: ResourceArticle) => {
    const text = [
      'ASSOCIATION RENAÎTRE · KËRU SOUTURA',
      'Le lieu sûr pour se relever',
      '------------------------------------------------------------',
      `Catégorie : ${article.category}`,
      `Date de publication : ${article.publishedDate}`,
      `Auteur : ${article.author}`,
      '',
      article.title.toUpperCase(),
      '',
      article.summary,
      '',
      article.content,
      '',
      '------------------------------------------------------------',
      'Urgences Sénégal : Police 17 · Gendarmerie 800 00 20 20 · SAMU 1515 · Centre Ginddi 116',
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${article.id}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (selectedArticle) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <button
          type="button"
          onClick={() => onSelectArticle(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A2246] dark:text-teal-300 hover:text-[#0D6E66] dark:hover:text-teal-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au centre de ressources</span>
        </button>

        <article className="glass-card rounded-3xl p-7 sm:p-11 space-y-7">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
            <span className="font-semibold text-[#0D6E66] dark:text-teal-300">{selectedArticle.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{selectedArticle.publishedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedArticle.author}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A2246] dark:text-white leading-tight">
            {selectedArticle.title}
          </h1>

          <p className="text-base sm:text-lg text-stone-700 dark:text-slate-200 font-medium leading-relaxed border-b border-stone-200/80 dark:border-white/10 pb-6">
            {selectedArticle.summary}
          </p>

          <div className="space-y-4 text-base text-stone-700 dark:text-slate-300 leading-relaxed whitespace-pre-line max-w-prose">
            {selectedArticle.content}
          </div>

          <div className="pt-6 border-t border-stone-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-stone-500 dark:text-slate-400">
              Publication vérifiée · Association Renaître · Këru Soutura
            </span>
            <button
              type="button"
              onClick={() => handleDownloadFiche(selectedArticle)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0A2246] hover:bg-[#071A36] dark:bg-teal-600 dark:hover:bg-teal-500 rounded-full transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{selectedArticle.downloadLabel || 'Télécharger la fiche'}</span>
            </button>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold tracking-widest uppercase text-[#0D6E66] dark:text-teal-400">
          Information & Sensibilisation
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A2246] dark:text-white">
          Centre de ressources et guides pratiques
        </h1>
        <p className="text-base text-stone-600 dark:text-slate-300 leading-relaxed">
          Articles pédagogiques, fiches pratiques sur les droits fondamentaux au Sénégal et
          supports de prévention rédigés avec rigueur et bienveillance.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <label htmlFor="resource-search" className="sr-only">
            Rechercher une ressource
          </label>
          <input
            id="resource-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un guide, une thématique, un droit..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white/75 dark:bg-[#0B172E]/80 text-stone-900 dark:text-slate-100 border border-stone-200 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D6E66]/20 focus:border-[#0D6E66] transition-colors"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par catégorie de ressource">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-[#0A2246] dark:bg-teal-600 text-white'
                  : 'bg-[#FAF8F5]/80 dark:bg-white/10 text-stone-700 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-white/15'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-sm text-stone-600 dark:text-slate-300">
          Aucune ressource publiée ne correspond à cette recherche.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((article) => (
            <article
              key={article.id}
              className="glass-card hover:-translate-y-1 transition-all duration-200 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                  <span className="font-semibold text-[#0D6E66] dark:text-teal-300">{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{article.publishedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.author}</span>
                </div>
                <h2 className="font-display text-xl font-semibold text-[#0A2246] dark:text-white">
                  {article.title}
                </h2>
                <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">{article.summary}</p>
              </div>

              <div className="pt-4 border-t border-stone-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectArticle(article)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2246] dark:text-amber-300 hover:text-[#0D6E66] dark:hover:text-teal-300 transition-colors"
                >
                  <span>Lire l’article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadFiche(article)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-[#0A2246] dark:hover:text-white transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
