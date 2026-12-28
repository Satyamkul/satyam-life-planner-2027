import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  WifiOff,
  Download,
  Cloud,
  RefreshCw,
} from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { usePlannerStore } from '../../store/usePlannerStore';
import { NAV_ITEMS } from './navConfig';
import { MeshBackground } from './MeshBackground';
import { CommandPalette } from './CommandPalette';
import { QuickAddModal } from './QuickAddModal';
import { ToastContainer } from '../ui/ToastContainer';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const activeModule = usePlannerStore((s) => s.activeModule);
  const setActiveModule = usePlannerStore((s) => s.setActiveModule);
  const sidebarCollapsed = usePlannerStore((s) => s.sidebarCollapsed);
  const toggleSidebar = usePlannerStore((s) => s.toggleSidebar);
  const setCommandPaletteOpen = usePlannerStore((s) => s.setCommandPaletteOpen);
  const setQuickAddOpen = usePlannerStore((s) => s.setQuickAddOpen);
  const theme = usePlannerStore((s) => s.data.settings.theme);
  const updateData = usePlannerStore((s) => s.updateData);
  const profileName = usePlannerStore((s) => s.data.profile.name);
  const syncStatus = usePlannerStore((s) => s.syncStatus);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);
  const { canInstall, promptInstall } = usePWAInstall();

  React.useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const toggleTheme = () => {
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    updateData((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme: isCurrentlyDark ? 'light' : 'dark' },
    }));
  };

  const groups: Array<'Core' | 'Health' | 'Career & Money' | 'System'> = [
    'Core',
    'Health',
    'Career & Money',
    'System',
  ];

  const mobilePrimaryIds = ['dashboard', 'day-planner', 'workout', 'study'] as const;

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative overflow-x-hidden">
      <MeshBackground />

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={clsx(
          'hidden md:flex flex-col sticky top-0 h-screen shrink-0 z-30 p-3 transition-all duration-200 no-print',
          sidebarCollapsed ? 'w-[84px]' : 'w-[258px]',
        )}
      >
        <div className="glass-panel rounded-[24px] flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between px-3.5 py-4 border-b border-slate-900/10 dark:border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-glow">
                27
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="font-extrabold text-sm leading-tight truncate">Satyam 2027</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">Life Planner OS</div>
                </div>
              )}
            </div>
            <button
              onClick={toggleSidebar}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-900/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 shrink-0"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4 no-scrollbar" aria-label="Main navigation">
            {groups.map((grp) => (
              <div key={grp}>
                {!sidebarCollapsed && (
                  <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {grp}
                  </div>
                )}
                <div className="space-y-0.5">
                  {NAV_ITEMS.filter((i) => i.group === grp).map((item) => {
                    const Icon = item.icon;
                    const active = activeModule === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveModule(item.id)}
                        title={sidebarCollapsed ? item.label : undefined}
                        className={clsx(
                          'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all min-h-[40px]',
                          active
                            ? 'bg-accent text-white shadow-glow'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/[0.08]',
                          sidebarCollapsed && 'justify-center px-0',
                        )}
                      >
                        <Icon className="w-[18px] h-[18px] shrink-0" />
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="p-2.5 border-t border-slate-900/10 dark:border-white/10 space-y-1.5">
            {!sidebarCollapsed && canInstall && (
              <button
                onClick={() => void promptInstall()}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-500/25"
              >
                <Download className="w-3.5 h-3.5" /> Install App
              </button>
            )}
            <button
              onClick={() => setQuickAddOpen(true)}
              className={clsx(
                'w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-accent/15 text-accent dark:text-indigo-200 font-bold text-xs hover:bg-accent/25 min-h-[40px]',
              )}
            >
              <Plus className="w-4 h-4" />
              {!sidebarCollapsed && <span>Quick Add</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 px-3 sm:px-6 pt-3 pb-2 no-print">
          <div className="glass-panel rounded-2xl px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="md:hidden w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-500 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                27
              </div>
              <button
                onClick={() => setCommandPaletteOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/50 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 hover:bg-white/75 dark:hover:bg-white/10 min-w-0 max-w-[260px] sm:w-64 min-h-[36px]"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Search anything...</span>
                <kbd className="hidden sm:inline ml-auto px-1.5 py-0.5 rounded bg-slate-900/10 dark:bg-white/10 text-[10px]">
                  ⌘K
                </kbd>
              </button>
              {offline && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold shrink-0">
                  <WifiOff className="w-3 h-3" /> Offline
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => setActiveModule('settings')}
                title="Open Cloud Sync & Backup settings"
                className={clsx(
                  'hidden sm:inline-flex items-center gap-1 px-2.5 h-8 rounded-full text-[11px] font-bold border transition',
                  syncStatus === 'synced'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : syncStatus === 'syncing'
                    ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
                    : syncStatus === 'error'
                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                    : syncStatus === 'offline'
                    ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30'
                    : 'bg-white/40 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border-slate-900/10 dark:border-white/10',
                )}
              >
                {syncStatus === 'syncing' ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <Cloud className="w-3 h-3" />
                )}
                {syncStatus === 'synced'
                  ? 'Synced'
                  : syncStatus === 'syncing'
                  ? 'Syncing…'
                  : syncStatus === 'error'
                  ? 'Sync Err'
                  : syncStatus === 'offline'
                  ? 'Offline'
                  : syncStatus === 'idle'
                  ? 'Sign in'
                  : 'Local'}
              </button>
              <span className="hidden lg:inline text-xs font-semibold text-slate-600 dark:text-slate-400 mr-1">
                {profileName.split(' ')[0]} · {theme === 'system' ? 'Auto' : theme}
              </span>
              <button
                onClick={toggleTheme}
                aria-label="Toggle light or dark theme"
                className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/50 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/10 hover:bg-white/80 dark:hover:bg-white/15"
              >
                <Sun className="w-4 h-4 hidden dark:block text-amber-300" />
                <Moon className="w-4 h-4 block dark:hidden text-indigo-700" />
              </button>
              <button
                onClick={() => setQuickAddOpen(true)}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl bg-accent text-white text-xs font-bold shadow-glow hover:brightness-110"
              >
                <Plus className="w-4 h-4" /> Quick Add
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable View */}
        <main className="flex-1 px-3 sm:px-6 pt-2 pb-28 md:pb-8 w-full max-w-[1440px] mx-auto min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar with floating "+" button */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-1 no-print"
      >
        <div className="glass-strong rounded-[22px] h-[64px] grid grid-cols-5 items-center px-1 shadow-2xl">
          {mobilePrimaryIds.slice(0, 2).map((id) => {
            const item = NAV_ITEMS.find((n) => n.id === id)!;
            const Icon = item.icon;
            const active = activeModule === id;
            return (
              <button
                key={id}
                onClick={() => setActiveModule(id)}
                className={clsx(
                  'flex flex-col items-center justify-center min-h-[44px] rounded-xl text-[10px] font-semibold gap-0.5',
                  active ? 'text-accent' : 'text-slate-600 dark:text-slate-400',
                )}
              >
                <Icon className="w-5 h-5" />
                {item.shortLabel}
              </button>
            );
          })}

          {/* Floating Center "+" Quick Add */}
          <div className="flex items-center justify-center">
            <button
              onClick={() => setQuickAddOpen(true)}
              aria-label="Quick add"
              className="w-12 h-12 -mt-6 rounded-2xl bg-accent text-white shadow-glow flex items-center justify-center active:scale-95 border border-white/25"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>

          {mobilePrimaryIds.slice(2, 3).map((id) => {
            const item = NAV_ITEMS.find((n) => n.id === id)!;
            const Icon = item.icon;
            const active = activeModule === id;
            return (
              <button
                key={id}
                onClick={() => setActiveModule(id)}
                className={clsx(
                  'flex flex-col items-center justify-center min-h-[44px] rounded-xl text-[10px] font-semibold gap-0.5',
                  active ? 'text-accent' : 'text-slate-600 dark:text-slate-400',
                )}
              >
                <Icon className="w-5 h-5" />
                {item.shortLabel}
              </button>
            );
          })}

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center min-h-[44px] rounded-xl text-[10px] font-semibold gap-0.5 text-slate-600 dark:text-slate-400"
          >
            <Menu className="w-5 h-5" />
            More
          </button>
        </div>
      </nav>

      {/* Mobile Full Modules Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div
            className="md:hidden fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-end"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong w-full rounded-t-[28px] p-5 max-h-[82vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-extrabold text-lg">All 15 Modules</h3>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveModule(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={clsx(
                        'flex flex-col items-center justify-center p-3 rounded-2xl min-h-[76px] gap-1.5 text-center border transition-all',
                        active
                          ? 'bg-accent text-white border-white/20 shadow-glow'
                          : 'bg-white/45 dark:bg-white/[0.06] border-slate-900/10 dark:border-white/10',
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-[11px] font-semibold leading-tight">{item.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <CommandPalette />
      <QuickAddModal />
      <ToastContainer />
    </div>
  );
};
