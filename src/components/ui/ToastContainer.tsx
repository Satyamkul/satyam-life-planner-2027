import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';

export const ToastContainer: React.FC = () => {
  const toasts = usePlannerStore((s) => s.toasts);
  const dismissToast = usePlannerStore((s) => s.dismissToast);

  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-3 sm:right-5 z-[60] flex flex-col gap-2 max-w-[92vw] sm:max-w-sm no-print"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="glass-strong rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 text-xs sm:text-sm"
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                t.tone === 'success'
                  ? 'bg-emerald-500'
                  : t.tone === 'error'
                  ? 'bg-rose-500'
                  : t.tone === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-accent'
              }`}
            />
            <span className="flex-1 font-medium">{t.message}</span>
            {t.undoAction && (
              <button
                onClick={() => {
                  t.undoAction?.();
                  dismissToast(t.id);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent/15 text-accent font-bold text-xs hover:bg-accent/25"
              >
                <RotateCcw className="w-3 h-3" /> Undo
              </button>
            )}
            <button
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-slate-500 hover:text-slate-800 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
