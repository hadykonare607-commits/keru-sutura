import { Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import type { TranslationBundle } from '../../i18n/translations';

export type PublicRoute =
  | 'home'
  | 'resources'
  | 'directory'
  | 'urgences'
  | 'orientation'
  | 'mobilize'
  | 'privacy'
  | 'backoffice';

interface PublicHeaderProps {
  currentRoute: PublicRoute;
  onNavigate: (route: PublicRoute) => void;
  t: TranslationBundle;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const LOGO_URL = '/assets/aistudio/WhatsApp_Image_2026-12-12_at_22.48.04_0fdaecb2.jpeg';

export function PublicHeader({
  currentRoute,
  onNavigate,
  t,
  darkMode,
  onToggleDarkMode,
}: PublicHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { route: PublicRoute; label: string }[] = [
    { route: 'home', label: t.navHome },
    { route: 'resources', label: t.navResources },
    { route: 'directory', label: t.navDirectory },
    { route: 'mobilize', label: t.navMobilize },
    { route: 'backoffice', label: t.navBackoffice },
  ];

  const handleNav = (route: PublicRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 pt-3 px-4 sm:px-6 lg:px-8 pointer-events-none">
      <div className="pointer-events-auto max-w-7xl mx-auto h-16 px-4 sm:px-6 rounded-2xl bg-[#FAF8F5]/75 dark:bg-[#0B152A]/72 backdrop-blur-xl border border-white/75 dark:border-white/12 shadow-[0_8px_32px_rgba(10,34,70,0.07)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] flex items-center justify-between gap-6 transition-colors duration-300">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2246] dark:focus-visible:outline-teal-400 rounded-full pr-1 group"
        >
          <img
            src={LOGO_URL}
            alt="Logo Association Renaître, Këru Soutura"
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-full object-cover ring-1 ring-stone-200/80 dark:ring-white/20 transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-display text-xl font-semibold tracking-tight text-[#0A2246] dark:text-white whitespace-nowrap">
            {t.brandName}
          </span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-slate-300"
        >
          {navItems.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A2246] dark:focus-visible:outline-teal-400 ${
                  active
                    ? 'text-[#0A2246] dark:text-white font-semibold'
                    : 'hover:text-[#0A2246] dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0D6E66] dark:bg-teal-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + 1 Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Activer le mode jour' : 'Activer le mode nuit'}
            aria-pressed={darkMode}
            title={darkMode ? 'Mode jour' : 'Mode nuit'}
            className="p-2.5 rounded-full border border-stone-200/80 dark:border-white/15 bg-white/80 dark:bg-white/5 text-stone-700 dark:text-amber-300 hover:bg-white dark:hover:bg-white/12 transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => handleNav('orientation')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-semibold text-white bg-[#0D6E66] hover:bg-[#095952] dark:bg-teal-600 dark:hover:bg-teal-500 rounded-full shadow-sm shadow-[#0D6E66]/20 transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E66]"
          >
            {t.ctaOrientation}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2.5 rounded-full border border-stone-200/80 dark:border-white/15 bg-white/80 dark:bg-white/5 text-stone-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/12 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Glass Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto lg:hidden mt-2 max-w-7xl mx-auto rounded-2xl border border-white/75 dark:border-white/12 bg-white/90 dark:bg-[#0B152A]/92 backdrop-blur-xl px-4 py-4 space-y-1.5 shadow-xl">
          {navItems.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                currentRoute === item.route
                  ? 'bg-[#0A2246]/8 dark:bg-white/10 text-[#0A2246] dark:text-white font-semibold'
                  : 'text-stone-700 dark:text-slate-300 hover:bg-stone-100/70 dark:hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNav('urgences')}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors"
          >
            {t.ctaEmergency}
          </button>
          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleNav('orientation')}
              className="w-full text-center px-4 py-3 rounded-full text-sm font-semibold text-white bg-[#0D6E66] hover:bg-[#095952] transition-colors"
            >
              {t.ctaOrientation}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
