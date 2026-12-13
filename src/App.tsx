import { useEffect, useState } from 'react';
import { BackofficeShell } from './components/backoffice/BackofficeShell';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { DirectoryPage } from './components/public/DirectoryPage';
import { MobilizationPage } from './components/public/MobilizationPage';
import { OrientationPage } from './components/public/OrientationPage';
import { PrivacyPage } from './components/public/PrivacyPage';
import { PublicFooter } from './components/public/PublicFooter';
import { PublicHeader, type PublicRoute } from './components/public/PublicHeader';
import { PublicHome } from './components/public/PublicHome';
import { ResourcesPage } from './components/public/ResourcesPage';
import { UrgencesPage } from './components/public/UrgencesPage';
import {
  INITIAL_EVENTS,
  INITIAL_RESOURCES,
  INITIAL_STRUCTURES,
  INITIAL_SURVEYS,
} from './data/initialCatalog';
import type {
  DirectoryStructure,
  LanguageCode,
  ObservatorySurvey,
  PublicEvent,
  ResourceArticle,
} from './domain/types';
import { TRANSLATIONS } from './i18n/translations';
import { fetchPublicCatalog } from './services/dataService';
import { testConnection } from './services/firebase';

const THEME_STORAGE_KEY = 'renaitre_theme';

export default function App() {
  const [route, setRoute] = useState<PublicRoute>('home');
  const [language, setLanguage] = useState<LanguageCode>('fr');
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });

  const [resources, setResources] = useState<ResourceArticle[]>(INITIAL_RESOURCES);
  const [structures, setStructures] = useState<DirectoryStructure[]>(INITIAL_STRUCTURES);
  const [events, setEvents] = useState<PublicEvent[]>(INITIAL_EVENTS);
  const [surveys, setSurveys] = useState<ObservatorySurvey[]>(INITIAL_SURVEYS);
  const [selectedArticle, setSelectedArticle] = useState<ResourceArticle | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage failure
    }
  }, [darkMode]);

  useEffect(() => {
    testConnection();
    fetchPublicCatalog()
      .then((catalog) => {
        setResources(catalog.resources);
        setStructures(catalog.structures);
        setEvents(catalog.events);
        setSurveys(catalog.surveys);
      })
      .catch((err) => {
        console.warn('Public catalog fallback active:', err);
      });
  }, []);

  const navigate = (nextRoute: PublicRoute) => {
    setRoute(nextRoute);
    if (nextRoute !== 'resources') {
      setSelectedArticle(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const t = TRANSLATIONS[language];

  const accessibilityClasses = [
    largeText ? 'accessibility-large-text' : '',
    highContrast ? 'accessibility-high-contrast' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (route === 'backoffice') {
    return (
      <ErrorBoundary>
        <div className={accessibilityClasses}>
          <BackofficeShell
            darkMode={darkMode}
            onToggleDarkMode={toggleDarkMode}
            onExitToPublic={() => navigate('home')}
          />
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div
        className={`relative min-h-screen flex flex-col bg-[#FAF8F5] dark:bg-[#060D1B] text-stone-900 dark:text-slate-100 transition-colors duration-300 ${accessibilityClasses}`}
      >
        <PublicHeader
          currentRoute={route}
          onNavigate={navigate}
          t={t}
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
        />

        <main className="flex-1 relative">
          <div key={route} className="animate-route-enter">
            {route === 'home' && (
              <PublicHome
                t={t}
                language={language}
                onChangeLanguage={setLanguage}
                largeText={largeText}
                onToggleLargeText={() => setLargeText((v) => !v)}
                highContrast={highContrast}
                onToggleHighContrast={() => setHighContrast((v) => !v)}
                darkMode={darkMode}
                onToggleDarkMode={toggleDarkMode}
                resources={resources}
                events={events}
                onNavigate={navigate}
                onOpenArticle={(article) => {
                  setSelectedArticle(article);
                  setRoute('resources');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {route === 'resources' && (
              <ResourcesPage
                resources={resources}
                selectedArticle={selectedArticle}
                onSelectArticle={setSelectedArticle}
              />
            )}

            {route === 'directory' && <DirectoryPage structures={structures} />}
            {route === 'urgences' && <UrgencesPage structures={structures} onNavigate={navigate} />}
            {route === 'orientation' && <OrientationPage onNavigate={navigate} />}
            {route === 'mobilize' && <MobilizationPage events={events} surveys={surveys} />}
            {route === 'privacy' && <PrivacyPage />}
          </div>
        </main>

        <PublicFooter onNavigate={navigate} />
      </div>
    </ErrorBoundary>
  );
}
