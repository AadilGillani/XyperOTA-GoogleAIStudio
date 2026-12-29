import React from 'react';
import { ArrowLeft, ChevronRight, Search, X, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function BrandWordmark({ size = 'lg' }: { size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const cls =
    size === 'xl'
      ? 'text-[44px] leading-none tracking-[-0.03em]'
      : size === 'lg'
        ? 'text-3xl tracking-[-0.03em]'
        : size === 'md'
          ? 'text-xl tracking-[-0.02em]'
          : 'text-base tracking-[-0.01em]';
  return (
    <span className={`font-display font-bold inline-flex items-baseline whitespace-nowrap shrink-0 ${cls}`}>
      <span className="text-[var(--text)]">Xyper</span>
      <span
        className="bg-clip-text text-transparent"
        style={{ backgroundImage: 'linear-gradient(120deg, var(--accent) 0%, #6eb5ff 100%)' }}
      >
        OTA
      </span>
    </span>
  );
}

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <div
      className="flex items-center justify-center shrink-0 shadow-sm"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        background: 'linear-gradient(135deg, var(--accent) 0%, #1a4fd6 100%)',
      }}
    >
      <Zap className="text-white" size={Math.round(size * 0.56)} strokeWidth={2.4} />
    </div>
  );
}

export function Card({
  children,
  className = '',
  onClick,
  hero = false,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hero?: boolean;
}) {
  const { uiStyle } = useApp();
  const base =
    uiStyle === 'hyperos'
      ? 'rounded-[22px] bg-[var(--card)]'
      : 'rounded-[22px] border border-[var(--stroke)]';
  const bgStyle =
    hero && uiStyle === 'classic'
      ? { background: 'linear-gradient(135deg, var(--hero-a), var(--hero-b), var(--hero-c))' }
      : uiStyle === 'classic'
        ? { backgroundColor: 'var(--card)' }
        : undefined;

  return (
    <div
      onClick={onClick}
      style={bgStyle}
      className={`${base} ${onClick ? 'cursor-pointer active:scale-[0.99] transition-transform duration-150 hover:bg-[var(--card-high)]/60' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeader({
  title,
  count,
  action,
}: {
  title: string;
  count?: number;
  action?: React.ReactNode;
}) {
  const { uiStyle } = useApp();
  return (
    <div className="flex items-center justify-between gap-2 px-2 pt-6 pb-2">
      <div className="flex items-center gap-2">
        <h2
          className={
            uiStyle === 'hyperos'
              ? 'text-[13px] font-semibold text-[var(--text-dim)]'
              : 'text-xs font-semibold tracking-wider text-[var(--accent)]'
          }
        >
          {title}
        </h2>
        {typeof count === 'number' && (
          <span className="text-xs text-[var(--text-faint)] tabular-nums">{count}</span>
        )}
      </div>
      {action}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className = '',
  icon,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-2))' }}
      className={`min-h-[48px] px-5 py-2.5 rounded-full text-white font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}

export function OutlineButton({
  children,
  onClick,
  disabled,
  className = '',
  icon,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[46px] px-5 py-2 rounded-full bg-[var(--card-high)] text-[var(--text)] font-semibold text-[14px] inline-flex items-center justify-center gap-2 border border-[var(--stroke)] hover:border-[var(--accent)]/50 transition-colors duration-150 active:scale-[0.98] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0 ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}

export function SettingRow({
  icon,
  iconBg,
  title,
  subtitle,
  value,
  onClick,
  trailing,
}: {
  icon?: React.ReactNode;
  iconBg?: string;
  title: string;
  subtitle?: string;
  value?: string;
  onClick?: () => void;
  trailing?: React.ReactNode;
}) {
  const { uiStyle } = useApp();
  const isHyper = uiStyle === 'hyperos';
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      className={`flex items-center gap-3.5 px-4 py-3.5 min-h-[58px] ${onClick ? 'cursor-pointer hover:bg-[var(--card-high)]/70 active:bg-[var(--card-high)] transition-colors duration-150 first:rounded-t-[22px] last:rounded-b-[22px]' : ''}`}
    >
      {icon && (
        <div
          className={`shrink-0 flex items-center justify-center ${isHyper ? 'w-8 h-8 rounded-[10px] text-white' : 'w-9 h-9 rounded-[12px]'}`}
          style={{
            backgroundColor: isHyper ? (iconBg ?? 'var(--accent)') : `color-mix(in srgb, ${iconBg ?? 'var(--accent)'} 18%, transparent)`,
            color: isHyper ? '#ffffff' : (iconBg ?? 'var(--accent)'),
          }}
        >
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="text-[15px] font-medium text-[var(--text)] leading-snug">{title}</div>
        {subtitle && (
          <div className="text-[13px] text-[var(--text-dim)] leading-snug mt-0.5">{subtitle}</div>
        )}
      </div>
      {value && (
        <span className="text-[13px] text-[var(--text-dim)] max-w-[140px] truncate tabular-nums shrink-0">
          {value}
        </span>
      )}
      {trailing ?? (onClick ? <ChevronRight className="w-4 h-4 text-[var(--text-faint)] shrink-0 rtl:rotate-180" /> : null)}
    </div>
  );
}

export function GroupDivider() {
  return <div className="h-px bg-[var(--stroke)]/70 mx-4" />;
}

export function ToggleSwitch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => { e.stopPropagation(); onChange(!checked); }}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150 cursor-pointer ${checked ? 'bg-[var(--accent)]' : 'bg-[var(--stroke)]'}`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-150 ${checked ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1'}`}
      />
    </button>
  );
}

export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex p-1 rounded-full bg-[var(--card-high)] border border-[var(--stroke)]/60 gap-0.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-[var(--accent)] text-white shadow-sm'
                : 'text-[var(--text-dim)] hover:text-[var(--text)]'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className = '',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="w-4 h-4 text-[var(--text-dim)] absolute start-4 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-h-[46px] ps-11 pe-10 rounded-full bg-[var(--card)] border border-[var(--stroke)] text-[15px] text-[var(--text)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-[var(--accent)] transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute end-3 p-1.5 rounded-full text-[var(--text-dim)] hover:text-[var(--text)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function StatusTag({
  label,
  tone = 'blue',
}: {
  label: string;
  tone?: 'blue' | 'green' | 'amber' | 'red' | 'muted';
}) {
  const colorMap = {
    blue: 'var(--accent)',
    green: 'var(--green)',
    amber: 'var(--amber)',
    red: 'var(--red)',
    muted: 'var(--text-dim)',
  };
  const c = colorMap[tone];
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0"
      style={{ backgroundColor: `color-mix(in srgb, ${c} 16%, transparent)`, color: c }}
    >
      {label}
    </span>
  );
}

export function InfoRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 px-4 text-sm">
      <span className="text-[var(--text-dim)] shrink-0">{label}</span>
      <span className={`text-[var(--text)] text-end break-all ${mono ? 'font-mono-data text-[13px]' : 'font-medium'}`}>
        {value}
      </span>
    </div>
  );
}

export function AppAvatar({ name, pkg, size = 44 }: { name: string; pkg: string; size?: number }) {
  const hues = ['#2f7bff', '#14a9e0', '#6366f1', '#22b573', '#0ea5e9', '#8b5cf6'];
  let hash = 0;
  for (let i = 0; i < pkg.length; i++) hash = (hash * 31 + pkg.charCodeAt(i)) | 0;
  const bg = hues[Math.abs(hash) % hues.length];
  const initial = (name.trim()[0] || 'A').toUpperCase();
  return (
    <div
      className="shrink-0 flex items-center justify-center font-display font-bold text-white shadow-sm"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.28), backgroundColor: bg, fontSize: Math.round(size * 0.42) }}
    >
      {initial}
    </div>
  );
}

export function ProgressRing({
  fraction,
  size = 112,
  stroke = 10,
  color = 'var(--accent)',
  children,
}: {
  fraction: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, fraction));
  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--stroke)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

export function FullPageOverlay({
  title,
  onBack,
  action,
  children,
}: {
  title: string;
  onBack: () => void;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-top)] animate-fade-in">
      <header className="sticky top-0 z-20 flex items-center gap-2 px-3 h-14 bg-[var(--bg-top)]/90 backdrop-blur-md border-b border-[var(--stroke)]/60">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[var(--text)] hover:bg-[var(--card-high)] cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
        </button>
        <h1 className="flex-1 text-[17px] font-display font-semibold text-[var(--text)] truncate">{title}</h1>
        {action}
      </header>
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 pt-4 pb-16">{children}</div>
      </main>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full sm:max-w-lg max-h-[88vh] overflow-y-auto rounded-t-[26px] sm:rounded-[26px] bg-[var(--card)] border border-[var(--stroke)] p-5 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--stroke)]/70">
          <h3 className="text-[18px] font-display font-semibold text-[var(--text)]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-dim)] hover:bg-[var(--card-high)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ScreenTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-1 pt-5 pb-4">
      <div>
        <h1 className="text-[30px] font-display font-bold tracking-[-0.02em] text-[var(--text)] leading-tight">{title}</h1>
        {subtitle && <p className="text-[14px] text-[var(--text-dim)] mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function WarningBanner({ title, body, tone = 'amber' }: { title: string; body: string; tone?: 'amber' | 'red' | 'blue' }) {
  const color = tone === 'red' ? 'var(--red)' : tone === 'blue' ? 'var(--accent)' : 'var(--amber)';
  return (
    <div
      className="rounded-[18px] p-4 border text-sm"
      style={{
        backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`,
        borderColor: `color-mix(in srgb, ${color} 35%, transparent)`,
      }}
    >
      <div className="font-semibold mb-1" style={{ color }}>{title}</div>
      <div className="text-[var(--text-dim)] leading-relaxed">{body}</div>
    </div>
  );
}

export function Toast() {
  const { toastMessage } = useApp();
  if (!toastMessage) return null;
  return (
    <div className="fixed bottom-24 lg:bottom-6 inset-x-0 z-[80] flex justify-center px-4 pointer-events-none">
      <div className="px-4 py-2.5 rounded-full bg-[var(--card-high)] text-[var(--text)] border border-[var(--stroke)] shadow-lg text-sm font-medium animate-fade-in">
        {toastMessage}
      </div>
    </div>
  );
}
