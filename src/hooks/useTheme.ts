import { useEffect } from 'react';
import { usePlannerStore } from '../store/usePlannerStore';
import { ACCENT_PRESETS } from '../utils/effects';

export function useThemeSync() {
  const theme = usePlannerStore((s) => s.data.settings.theme);
  const accent = usePlannerStore((s) => s.data.settings.accent);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      const isDark = theme === 'dark' || (theme === 'system' && systemDark);
      root.classList.toggle('dark', isDark);
    };
    apply();
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener('change', apply);
    return () => mq?.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    const preset = ACCENT_PRESETS[accent] || ACCENT_PRESETS.indigo;
    document.documentElement.style.setProperty('--accent-rgb', preset.rgb);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', preset.hex);
  }, [accent]);
}
