import { onAuthStateChanged } from 'firebase/auth';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CalendarClock,
  FolderKanban,
  Handshake,
  LayoutDashboard,
  Lock,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  Users,
  Wallet,
} from 'lucide-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { canOpenModule, ROLE_LABELS, type BackofficeModule } from '../../domain/permissions';
import type { UserAccount } from '../../domain/types';
import {
  fetchBackofficeBundle,
  seedInstitutionalCatalog,
  syncCurrentUserProfile,
  type BackofficeDataBundle,
} from '../../services/dataService';
import { auth, logOut, signInWithGoogle } from '../../services/firebase';
import { LOGO_URL } from '../public/PublicHeader';
import { DashboardModule } from './DashboardModule';
import { MembersModule, PolesModule } from './MembersAndPolesModule';
import {
  AdminModule,
  EditorialModule,
  ObservatoryModule,
} from './ObservatoryAndAdminModule';
import { OrientationsModule } from './OrientationsModule';
import { FinancesModule, PartnershipsModule } from './PartnershipsAndFinancesModule';
import { MeetingsModule, ProjectsModule } from './ProjectsAndMeetingsModule';

interface BackofficeShellProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onExitToPublic: () => void;
}

export function BackofficeShell({
  darkMode,
  onToggleDarkMode,
  onExitToPublic,
}: BackofficeShellProps) {
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserAccount | null>(null);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeModule, setActiveModule] = useState<BackofficeModule>('dashboard');
  const [data, setData] = useState<BackofficeDataBundle | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const loadData = useCallback(async (profile: UserAccount) => {
    setLoadingData(true);
    setDataError('');
    try {
      const bundle = await fetchBackofficeBundle(profile);
      setData(bundle);
    } catch (err) {
      console.error(err);
      setDataError(
        err instanceof Error
          ? err.message
          : 'Impossible de charger les données du back-office.',
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUserProfile(null);
        setData(null);
        setAuthReady(true);
        return;
      }

      try {
        const profile = await syncCurrentUserProfile(
          fbUser.uid,
          fbUser.email ?? '',
          fbUser.displayName ?? '',
        );
        setUserProfile(profile);
        setAuthReady(true);
        if (profile.active) {
          await loadData(profile);
        }
      } catch (err) {
        console.error(err);
        setAuthError(
          "Impossible de vérifier votre profil d'autorisation. Réessayez dans un instant.",
        );
        setAuthReady(true);
      }
    });
    return unsub;
  }, [loadData]);

  const handleLogin = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      setAuthError(
        'Connexion annulée ou bloquée par le navigateur. Veuillez autoriser la fenêtre de connexion Google.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await logOut();
    setUserProfile(null);
    setData(null);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] dark:bg-[#060D1B] text-sm text-stone-600 dark:text-slate-300">
        Vérification sécurisée de la session...
      </div>
    );
  }

  // Unauthenticated Login Gate
  if (!userProfile) {
    return (
      <div className="relative overflow-hidden min-h-screen bg-[#FAF8F5] dark:bg-[#060D1B] flex flex-col justify-center items-center p-6 transition-colors duration-300">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-teal-400/12 blur-3xl animate-float-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-amber-300/12 blur-3xl animate-float-reverse"
        />

        <div className="relative z-10 max-w-md w-full glass-card rounded-3xl p-8 sm:p-9 space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <img
                src={LOGO_URL}
                alt="Association Renaître"
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full object-cover ring-1 ring-stone-200 dark:ring-white/20"
              />
              <div>
                <h1 className="font-display text-2xl font-semibold text-[#0A2246] dark:text-white">
                  Espace Back-Office
                </h1>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  Association Renaître · Këru Soutura
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Activer le mode jour' : 'Activer le mode nuit'}
              className="p-2 rounded-full border border-stone-200/80 dark:border-white/15 bg-white/75 dark:bg-white/10 text-stone-700 dark:text-amber-300 hover:bg-white dark:hover:bg-white/15 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            Accès strictement réservé aux membres habilités du Bureau exécutif, responsables de
            pôles, secrétariat et trésorerie. Chaque session et accès sensible est journalisé.
          </p>

          {authError && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/30 text-xs text-red-800 dark:text-red-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleLogin}
            disabled={signingIn}
            className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#0A2246] hover:bg-[#071A36] dark:bg-teal-600 dark:hover:bg-teal-500 disabled:opacity-60 rounded-full shadow-sm transition-all duration-200"
          >
            {signingIn ? 'Connexion en cours...' : 'Se connecter avec Google'}
          </button>

          <button
            type="button"
            onClick={onExitToPublic}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium text-stone-600 dark:text-slate-300 hover:text-[#0A2246] dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retourner au site public</span>
          </button>
        </div>
      </div>
    );
  }

  // Pending validation gate
  if (!userProfile.active) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#060D1B] flex items-center justify-center p-6">
        <div className="max-w-lg w-full glass-card rounded-3xl p-8 space-y-5">
          <h1 className="font-display text-2xl font-semibold text-[#0A2246] dark:text-white">
            Compte en attente d’activation
          </h1>
          <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            Votre compte (<span className="font-mono">{userProfile.email}</span>) a bien été
            enregistré. Pour protéger les données des personnes accompagnées, un administrateur ou
            membre du Bureau exécutif doit activer vos autorisations avant tout accès au back-office.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0A2246] dark:bg-teal-600 rounded-full"
            >
              Se déconnecter
            </button>
            <button
              type="button"
              onClick={onExitToPublic}
              className="px-5 py-2.5 text-sm font-medium text-stone-700 dark:text-slate-200 border border-stone-300 dark:border-white/20 rounded-full hover:bg-stone-50 dark:hover:bg-white/10"
            >
              Retour au site public
            </button>
          </div>
        </div>
      </div>
    );
  }

  const allNavItems: { id: BackofficeModule; label: string; icon: ReactNode }[] = [
    { id: 'dashboard', label: 'Tableau de bord', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'orientations', label: 'Orientations', icon: <Lock className="w-4 h-4" /> },
    { id: 'members', label: 'Membres & Bénévoles', icon: <Users className="w-4 h-4" /> },
    { id: 'poles', label: 'Pôles opérationnels', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'projects', label: 'Activités & Projets', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'meetings', label: 'Réunions & PV', icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'partnerships', label: 'Partenariats', icon: <Handshake className="w-4 h-4" /> },
    { id: 'finances', label: 'Finances', icon: <Wallet className="w-4 h-4" /> },
    { id: 'observatory', label: 'Observatoire', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'editorial', label: 'Contenus & Annuaire', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'admin', label: 'Administration & CDP', icon: <ShieldCheck className="w-4 h-4" /> },
  ];
  const navItems = allNavItems.filter((item) => canOpenModule(userProfile, item.id));

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#060D1B] text-stone-900 dark:text-slate-100 flex flex-col lg:flex-row transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-white/80 dark:bg-[#0B152A]/85 backdrop-blur-xl border-b lg:border-b-0 lg:border-r border-stone-200/80 dark:border-white/10 shrink-0 flex flex-col justify-between">
        <div className="p-4 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-stone-200/80 dark:border-white/10">
            <img
              src={LOGO_URL}
              alt="Renaître"
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full object-cover ring-1 ring-stone-200 dark:ring-white/20"
            />
            <div className="min-w-0">
              <p className="font-display text-base font-semibold text-[#0A2246] dark:text-white truncate">
                Renaître
              </p>
              <p className="text-xs text-stone-500 dark:text-slate-400 truncate">
                Back-Office associatif
              </p>
            </div>
          </div>

          <nav aria-label="Modules Back-Office" className="space-y-1">
            {navItems.map((item) => {
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveModule(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0A2246] dark:bg-teal-600 text-white shadow-sm'
                      : 'text-stone-700 dark:text-slate-300 hover:bg-[#FAF8F5] dark:hover:bg-white/10'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-stone-200/80 dark:border-white/10 space-y-3 text-xs">
          <div className="space-y-0.5">
            <p className="font-semibold text-stone-900 dark:text-white truncate">
              {userProfile.displayName}
            </p>
            <p className="text-[#0D6E66] dark:text-teal-300 font-medium truncate">
              {ROLE_LABELS[userProfile.role]}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitToPublic}
              className="flex-1 px-3 py-1.5 text-center border border-stone-300 dark:border-white/15 rounded-lg text-stone-700 dark:text-slate-200 hover:bg-stone-50 dark:hover:bg-white/10"
            >
              Site public
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Se déconnecter"
              className="p-1.5 border border-stone-300 dark:border-white/15 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-50 dark:hover:bg-white/10"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 bo-dark-scope">
        <div className="bg-white/80 dark:bg-[#0B152A]/80 backdrop-blur-xl border-b border-stone-200/80 dark:border-white/10 px-6 py-3.5 flex items-center justify-between gap-4">
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Association Renaître · Këru Soutura /{' '}
            <span className="font-semibold text-[#0A2246] dark:text-white">
              {navItems.find((i) => i.id === activeModule)?.label}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Mode jour' : 'Mode nuit'}
              className="p-2 rounded-full border border-stone-200 dark:border-white/15 text-stone-700 dark:text-amber-300 hover:bg-stone-50 dark:hover:bg-white/10 transition-colors"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => loadData(userProfile)}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-stone-700 dark:text-slate-200 border border-stone-200 dark:border-white/15 rounded-full hover:bg-stone-50 dark:hover:bg-white/10"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Actualiser</span>
            </button>
          </div>
        </div>

        <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
          {dataError && (
            <div role="alert" className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/30 text-sm text-red-800 dark:text-red-200">
              {dataError}
            </div>
          )}

          {loadingData && !data ? (
            <div className="glass-card rounded-2xl p-10 text-center text-sm text-stone-500 dark:text-slate-400">
              Chargement sécurisé des données...
            </div>
          ) : (
            data && (
              <>
                {data.poles.length === 0 &&
                  canOpenModule(userProfile, 'admin') &&
                  activeModule === 'dashboard' && (
                    <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="text-base font-semibold text-[#0A2246] dark:text-white">
                          Base Firestore vierge détectée
                        </h2>
                        <p className="text-xs text-stone-600 dark:text-slate-300 mt-1">
                          Initialisez les 6 pôles opérationnels, l’annuaire vérifié du Sénégal et les
                          fiches de référence en un clic.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await seedInstitutionalCatalog(userProfile);
                          await loadData(userProfile);
                        }}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#0D6E66] rounded-full whitespace-nowrap"
                      >
                        Initialiser le référentiel
                      </button>
                    </div>
                  )}

                {activeModule === 'dashboard' && (
                  <DashboardModule
                    user={userProfile}
                    data={data}
                    onOpenModule={(m) => setActiveModule(m as BackofficeModule)}
                  />
                )}
                {activeModule === 'orientations' && (
                  <OrientationsModule
                    user={userProfile}
                    orientations={data.orientations}
                    onRefresh={() => loadData(userProfile)}
                  />
                )}
                {activeModule === 'members' && (
                  <MembersModule
                    user={userProfile}
                    members={data.members}
                    poles={data.poles}
                    mobilizations={data.mobilizations}
                    onRefresh={() => loadData(userProfile)}
                  />
                )}
                {activeModule === 'poles' && (
                  <PolesModule
                    user={userProfile}
                    poles={data.poles}
                    members={data.members}
                    onRefresh={() => loadData(userProfile)}
                  />
                )}
                {activeModule === 'projects' && (
                  <ProjectsModule
                    user={userProfile}
                    projects={data.projects}
                    poles={data.poles}
                    onRefresh={() => loadData(userProfile)}
                  />
                )}
                {activeModule === 'meetings' && (
                  <MeetingsModule
                    user={userProfile}
                    meetings={data.meetings}
                    onRefresh={() => loadData(userProfile)}
                  />
                )}
                {activeModule === 'partnerships' && (
                  <PartnershipsModule
                    user={userProfile}
                    partnerships={data.partnerships}
                    onRefresh={() => loadData(userProfile)}
                  />
                )}
                {activeModule === 'finances' && (
                  <FinancesModule
                    user={userProfile}
                    entries={data.financialEntries}
                    onRefresh={() => loadData(userProfile)}
                  />
                )}
                {activeModule === 'observatory' && (
                  <ObservatoryModule
                    user={userProfile}
                    surveys={data.surveys}
                    responses={data.observatoryResponses}
                    structures={data.structures}
                    onRefresh={() => loadData(userProfile)}
                  />
                )}
                {activeModule === 'editorial' && (
                  <EditorialModule
                    user={userProfile}
                    resources={data.resources}
                    structures={data.structures}
                    onRefresh={() => loadData(userProfile)}
                  />
                )}
                {activeModule === 'admin' && (
                  <AdminModule
                    user={userProfile}
                    users={data.users}
                    auditLogs={data.auditLogs}
                    onRefresh={() => loadData(userProfile)}
                  />
                )}
              </>
            )
          )}
        </div>
      </main>
    </div>
  );
}
