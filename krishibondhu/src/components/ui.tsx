import type { ReactNode } from 'react';
import { ArrowUpRight, Check, ChevronRight, type LucideIcon } from 'lucide-react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`earthy-surface rounded-2xl border shadow-soft ${className}`}>{children}</section>;
}

export function BottomNavigation({ items, ariaLabel = 'Primary mobile navigation' }: { items: { id: string; label: string; icon: LucideIcon; active: boolean; onClick: () => void }[]; ariaLabel?: string }) {
  return <nav aria-label={ariaLabel} className="mobile-dock">
    {items.map(({ id, label, icon: Icon, active, onClick }) => <button key={id} type="button" onClick={onClick} aria-label={label} aria-current={active ? 'page' : undefined} className={`mobile-dock-item${active ? ' is-active' : ''}`}>
      <span className="mobile-dock-icon"><Icon size={active ? 19 : 17} strokeWidth={active ? 2.5 : 2} /></span>
      <span className="mobile-dock-label">{label}</span>
    </button>)}
  </nav>;
}

export function SectionTitle({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="mb-5 flex items-end justify-between gap-3">
    <div className="min-w-0">{eyebrow && <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">{eyebrow}</p>}<h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">{title}</h2>{subtitle && <p className="mt-1 text-sm leading-5 text-slate-500">{subtitle}</p>}</div>
    {action}
  </div>;
}

export function SmallTag({ children, tone = 'green' }: { children: ReactNode; tone?: 'green' | 'amber' | 'slate' | 'blue' }) {
  const styles = { green: 'bg-emerald-50 text-emerald-800 ring-emerald-100', amber: 'bg-amber-50 text-amber-800 ring-amber-100', slate: 'bg-slate-100 text-slate-600 ring-slate-200', blue: 'bg-sky-50 text-sky-800 ring-sky-100' };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${styles[tone]}`}>{children}</span>;
}

export function PrimaryButton({ children, onClick, className = '', disabled = false, type = 'button' }: { children: ReactNode; onClick?: () => void; className?: string; disabled?: boolean; type?: 'button' | 'submit' }) {
  return <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-45 ${className}`}>{children}<ArrowUpRight size={16} /></button>;
}

export function TextButton({ children, onClick, className = '' }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return <button type="button" onClick={onClick} className={`inline-flex items-center gap-1 text-sm font-bold text-emerald-800 transition hover:text-emerald-950 ${className}`}>{children}<ChevronRight size={15} /></button>;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="inline-flex items-center gap-2.5 text-left">
    <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-emerald-700' : 'bg-slate-300'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} /></span>
    <span className="text-sm font-medium text-slate-700">{label}</span>
  </button>;
}

export function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-5 py-9 text-center"><div className="mb-3 text-emerald-700">{icon}</div><p className="font-bold text-slate-800">{title}</p><p className="mt-1 max-w-sm text-sm leading-5 text-slate-500">{description}</p></div>;
}

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return <div role="status" className="animate-float-in fixed bottom-24 left-1/2 z-[80] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white shadow-lift sm:bottom-6"><span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500"><Check size={14} /></span><span>{message}</span><button onClick={onClose} aria-label="Dismiss notification" className="ml-2 rounded-full px-1 text-slate-300 hover:text-white">×</button></div>;
}
