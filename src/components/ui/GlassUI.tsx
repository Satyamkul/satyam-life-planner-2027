import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  delay?: number;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  hover = false,
  delay = 0,
  onClick,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] }}
    whileHover={hover ? { y: -2, transition: { duration: 0.16 } } : undefined}
    onClick={onClick}
    className={clsx(
      'glass-panel rounded-[20px] p-4 sm:p-5 transition-colors',
      hover && 'cursor-pointer hover:border-accent/40',
      className,
    )}
  >
    {children}
  </motion.div>
);

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const variants = {
    primary:
      'bg-accent text-white border border-white/20 shadow-glow hover:brightness-110 active:scale-[0.98]',
    secondary:
      'bg-white/60 dark:bg-white/[0.08] text-slate-900 dark:text-slate-100 border border-slate-900/10 dark:border-white/15 hover:bg-white/80 dark:hover:bg-white/[0.14] active:scale-[0.98]',
    ghost:
      'bg-transparent text-slate-700 dark:text-slate-300 border border-transparent hover:bg-slate-900/5 dark:hover:bg-white/[0.08]',
    danger:
      'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 active:scale-[0.98]',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs min-h-[34px] rounded-xl gap-1.5',
    md: 'px-4 py-2 text-sm min-h-[42px] rounded-xl gap-2',
    lg: 'px-5 py-2.5 text-sm min-h-[46px] rounded-2xl gap-2',
  };
  return (
    <button
      {...props}
      className={clsx(
        'inline-flex items-center justify-center font-semibold transition-all select-none disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {children}
    </button>
  );
};

interface GlassModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const GlassModal: React.FC<GlassModalProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-lg',
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        className={clsx(
          'glass-strong w-full rounded-[24px] p-5 sm:p-6 max-h-[90vh] overflow-y-auto shadow-2xl',
          maxWidthClass,
        )}
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold tracking-tight">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-slate-900/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300"
          >
            ✕
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
};

interface ProgressRingProps {
  value: number; // 0..100
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  sublabel?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  size = 96,
  strokeWidth = 9,
  color = 'rgb(var(--accent-rgb))',
  label,
  sublabel,
}) => {
  const pct = Math.max(0, Math.min(100, value));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (pct / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-900/10 dark:text-white/10"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <span className="font-extrabold text-sm sm:text-base">{label ?? `${Math.round(pct)}%`}</span>
        {sublabel && <span className="text-[10px] text-slate-600 dark:text-slate-400">{sublabel}</span>}
      </div>
    </div>
  );
};

export const AnimatedNumber: React.FC<{ value: number; prefix?: string; suffix?: string; decimals?: number }> = ({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
}) => {
  const [display, setDisplay] = React.useState(value);
  React.useEffect(() => {
    const start = display;
    const diff = value - start;
    if (Math.abs(diff) < 0.01) {
      setDisplay(value);
      return;
    }
    const duration = 350;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(start + diff * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span>
      {prefix}
      {decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'default' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}> = ({ children, tone = 'default', className }) => {
  const styles = {
    default: 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-300',
    accent: 'bg-accent/15 text-accent dark:text-indigo-300 border border-accent/25',
    success: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25',
    warning: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30',
    danger: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/25',
    info: 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/25',
  };
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold',
        styles[tone],
        className,
      )}
    >
      {children}
    </span>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-10 px-4 rounded-2xl border border-dashed border-slate-900/15 dark:border-white/15">
    <div className="w-12 h-12 rounded-2xl bg-accent/15 text-accent flex items-center justify-center mb-3">
      {icon}
    </div>
    <h4 className="font-bold text-sm mb-1">{title}</h4>
    <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xs mb-4">{description}</p>
    {action}
  </div>
);

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
    <div>
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{title}</h1>
      {subtitle && <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const LoadingSkeleton: React.FC<{ lines?: number }> = ({ lines = 3 }) => (
  <div className="space-y-3 animate-pulse">
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className="h-14 rounded-2xl bg-slate-900/10 dark:bg-white/10" />
    ))}
  </div>
);
