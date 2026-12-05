import { useEffect, useState } from 'react';
import { ChevronDown, LogIn, LogOut, MapPin, Sprout, UserRound, Wifi, WifiOff, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Language } from '../types';
import type { SessionUser } from '../lib/auth';
import { t } from '../lib/i18n';

export interface MainNavigationItem {
  id: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  onSelect: () => void;
}

export default function MainNavigation({
  lang,
  onChangeLang,
  user,
  roleLabel,
  items,
  online,
  mobileMenuOpen,
  onMobileMenuOpenChange,
  onToggleOnline,
  onHome,
  onOpenAuth,
  onOpenProfile,
  onLogout,
  onDemo,
}: {
  lang: Language;
  onChangeLang: (value: Language) => void;
  user: SessionUser | null;
  roleLabel: string;
  items: MainNavigationItem[];
  online: boolean;
  mobileMenuOpen: boolean;
  onMobileMenuOpenChange: (open: boolean) => void;
  onToggleOnline: () => void;
  onHome: () => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onLogout: () => void;
  onDemo: () => void;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const primaryItems = items.slice(0, 4);
  const overflowItems = items.slice(4);
  const overflowActive = overflowItems.some((item) => item.active);
  const initials = user?.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');

  useEffect(() => {
    setProfileOpen(false);
    setMoreOpen(false);
  }, [user?.id]);

  const selectItem = (item: MainNavigationItem) => {
    setMoreOpen(false);
    setProfileOpen(false);
    onMobileMenuOpenChange(false);
    item.onSelect();
  };

  return <header className="sticky top-0 z-50 border-b border-white/50 bg-white/55 shadow-[0_8px_30px_rgba(6,95,70,.05)] backdrop-blur-2xl supports-[backdrop-filter]:bg-white/45">
    <div className="mx-auto max-w-[1440px] px-3 py-3 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <button type="button" onClick={onHome} className="flex shrink-0 items-center gap-2.5 text-left" aria-label={t(lang, 'brandHome')}>
          <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-900 text-white shadow-sm">
            <Sprout size={22} strokeWidth={2.4} />
            <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-emerald-700 bg-lime-300" />
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-extrabold tracking-tight text-emerald-950 sm:text-base">KrishiBondhu</span>
            <span className={`block text-[10px] font-bold tracking-wide text-emerald-700 ${lang === 'bn' ? 'font-bangla' : ''}`}>{t(lang, 'brandTagline')}</span>
          </span>
        </button>

        {items.length > 0 && <nav className="order-3 hidden min-w-0 flex-1 flex-wrap items-center justify-center gap-1 pb-0.5 xl:order-none xl:flex" aria-label={t(lang, 'mainNavigation')}>
          {primaryItems.map(({ id, label, icon: Icon, active, onSelect }) => <button
            key={id}
            type="button"
            title={label}
            onClick={() => selectItem({ id, label, icon: Icon, active, onSelect })}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-extrabold transition 2xl:gap-2 2xl:px-3 ${active ? 'bg-emerald-800 text-white shadow-sm shadow-emerald-950/15' : 'text-slate-600 hover:bg-white/70 hover:text-emerald-900'}`}
          >
            <Icon size={15} strokeWidth={active ? 2.6 : 2} />
            <span className={lang === 'bn' ? 'font-bangla' : ''}>{label}</span>
          </button>)}
          {overflowItems.length > 0 && <div className="relative shrink-0">
            <button type="button" onClick={() => { setProfileOpen(false); setMoreOpen((open) => !open); }} aria-expanded={moreOpen} aria-controls="main-navigation-overflow" title={t(lang, 'moreSections')} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-xs font-extrabold transition ${overflowActive ? 'bg-emerald-800 text-white' : 'text-slate-600 hover:bg-white/70 hover:text-emerald-900'}`}>
              <span>{t(lang, 'more')}</span><ChevronDown size={14} className={`transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
            </button>
            <div id="main-navigation-overflow" aria-hidden={!moreOpen} className={`absolute right-0 top-full z-[70] mt-2 grid min-w-56 gap-1 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl shadow-emerald-950/10 transition-[opacity,transform] duration-150 ease-out ${moreOpen ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none -translate-y-1 opacity-0'}`}>
              {overflowItems.map(({ id, label, icon: Icon, active, onSelect }) => <button key={id} type="button" tabIndex={moreOpen ? 0 : -1} title={label} onClick={() => selectItem({ id, label, icon: Icon, active, onSelect })} aria-current={active ? 'page' : undefined} className={`flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-extrabold transition ${active ? 'bg-emerald-800 text-white' : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-900'}`}>
                <Icon size={15} /><span>{label}</span>
              </button>)}
            </div>
          </div>}
        </nav>}

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 xl:ml-0">
          {user && <button type="button" onClick={onToggleOnline} title={t(lang, online ? 'switchToOffline' : 'switchToOnline')} aria-label={t(lang, online ? 'online' : 'offline')} className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-2 text-[11px] font-bold transition md:inline-flex 2xl:px-3 ${online ? 'border-emerald-200/80 bg-white/55 text-emerald-800 hover:bg-white/90' : 'border-amber-200 bg-amber-50/90 text-amber-800'}`}>
            {online ? <Wifi size={14} /> : <WifiOff size={14} />}
            <span className="hidden 2xl:inline">{t(lang, online ? 'online' : 'offline')}</span>
          </button>}

          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm" role="group" aria-label={t(lang, 'languageSelector')}>
            <button type="button" onClick={() => onChangeLang('bn')} aria-pressed={lang === 'bn'} className={`rounded-lg px-2 py-1.5 text-[11px] font-extrabold transition ${lang === 'bn' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}>বাংলা</button>
            <button type="button" onClick={() => onChangeLang('en')} aria-pressed={lang === 'en'} className={`rounded-lg px-2 py-1.5 text-[11px] font-extrabold transition ${lang === 'en' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}>EN</button>
          </div>

          {user ? <div className="relative">
            <button type="button" onClick={() => { setMoreOpen(false); setProfileOpen((open) => !open); }} aria-expanded={profileOpen} aria-controls={profileOpen ? 'main-navigation-profile' : undefined} aria-label={`${user.fullName}, ${roleLabel}`} className="inline-flex max-w-[44px] items-center gap-2 rounded-full border border-emerald-100 bg-white/75 p-1.5 pr-2.5 shadow-sm transition hover:bg-white sm:max-w-[170px] 2xl:max-w-[210px]">
              <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 text-[11px] font-extrabold text-emerald-800">{user.profileImage ? <img src={user.profileImage} alt="" className="h-full w-full object-cover" /> : initials}</span>
              <span className="hidden min-w-0 text-left sm:block">
                <span className="block truncate text-xs font-extrabold text-slate-800">{user.fullName}</span>
                <span className="mt-0.5 block truncate text-[10px] font-bold text-emerald-700">{roleLabel}</span>
              </span>
              <ChevronDown size={14} className={`hidden shrink-0 text-slate-400 transition sm:block ${profileOpen ? 'rotate-180' : ''}`} />
            </button>
            {profileOpen && <div id="main-navigation-profile" className="animate-float-in absolute right-0 top-full z-[70] mt-2 w-64 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl shadow-emerald-950/10">
              <div className="flex items-center gap-3 border-b border-slate-100 px-1 pb-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 text-sm font-extrabold text-emerald-800">{user.profileImage ? <img src={user.profileImage} alt="" className="h-full w-full object-cover" /> : initials}</span>
                <span className="min-w-0"><span className="block truncate text-sm font-extrabold text-slate-900">{user.fullName}</span><span className="mt-0.5 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{roleLabel}</span></span>
              </div>
              <p className="break-words px-1 py-3 text-xs text-slate-500">{user.contact}</p>
              {user.location?.address && <p className="mb-3 flex items-start gap-1.5 px-1 text-xs leading-5 text-slate-500"><MapPin size={13} className="mt-0.5 shrink-0" />{user.location.address}</p>}
              <button type="button" onClick={() => { setProfileOpen(false); onOpenProfile(); }} className="mb-1 flex w-full items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-extrabold text-emerald-800 transition hover:bg-emerald-100"><UserRound size={16} />{t(lang, 'profileInfo')}</button>
              <button type="button" onClick={() => { setProfileOpen(false); onLogout(); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-50"><LogOut size={16} />{t(lang, 'logout')}</button>
            </div>}
          </div> : <button type="button" onClick={onOpenAuth} aria-label={t(lang, 'loginSignup')} className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800 bg-emerald-800 px-2.5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-900 sm:px-3.5">
            <LogIn size={14} /><span className="hidden sm:inline">{t(lang, 'loginSignup')}</span>
          </button>}

          {user && <button type="button" onClick={onDemo} aria-label={t(lang, 'demoButton')} title={t(lang, 'demoButton')} className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-2.5 py-2.5 text-xs font-extrabold text-amber-950 shadow-sm transition hover:bg-amber-300 sm:px-3.5">
            <Zap size={14} fill="currentColor" /><span className="hidden md:inline">{t(lang, 'demoButton')}</span>
          </button>}

          {items.length > 0 && <button type="button" onClick={() => { setMoreOpen(false); setProfileOpen(false); onMobileMenuOpenChange(!mobileMenuOpen); }} aria-expanded={mobileMenuOpen} aria-controls="main-navigation-mobile-menu" aria-label={t(lang, 'moreSections')} title={t(lang, 'moreSections')} className="inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-white px-2.5 py-2.5 text-xs font-extrabold text-emerald-900 transition hover:bg-emerald-50 xl:hidden">
            <span className="hidden sm:inline">{t(lang, 'more')}</span><ChevronDown size={14} className={`transition-transform ${mobileMenuOpen ? 'rotate-180' : ''}`} />
          </button>}
        </div>
      </div>

      {items.length > 0 && <div aria-hidden={!mobileMenuOpen} className={`grid overflow-hidden transition-[grid-template-rows,margin] duration-200 ease-out xl:hidden ${mobileMenuOpen ? 'mt-3 grid-rows-[1fr]' : 'mt-0 grid-rows-[0fr]'}`}>
      <nav id="main-navigation-mobile-menu" className={`min-h-0 grid grid-cols-2 gap-2 overflow-hidden transition-[opacity,transform] duration-150 ease-out sm:grid-cols-3 lg:grid-cols-4 ${mobileMenuOpen ? 'pointer-events-auto translate-y-0 rounded-2xl border border-emerald-100 bg-white p-2 opacity-100 shadow-sm' : 'pointer-events-none -translate-y-1 opacity-0'}`} aria-label={t(lang, 'allSections')}>
        {items.map(({ id, label, icon: Icon, active, onSelect }) => <button key={id} type="button" tabIndex={mobileMenuOpen ? 0 : -1} title={label} onClick={() => selectItem({ id, label, icon: Icon, active, onSelect })} aria-current={active ? 'page' : undefined} className={`flex min-h-11 min-w-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-extrabold transition ${active ? 'bg-emerald-800 text-white' : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-900'}`}>
          <Icon size={15} className="shrink-0" /><span className="min-w-0 break-words">{label}</span>
        </button>)}
      </nav>
      </div>}

      {user && <div className="mt-2 flex min-w-0 items-center justify-between gap-2 border-t border-emerald-900/5 pt-2 md:hidden">
        <p className={`min-w-0 truncate text-[11px] font-bold text-slate-700 ${lang === 'bn' ? 'font-bangla' : ''}`}>
          {user ? user.fullName : t(lang, 'greeting')}
          {user && <span className="mx-1 inline-flex rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-800">{roleLabel}</span>}
          <span className="font-medium text-slate-400">— {user?.location?.address || t(lang, 'location')}</span>
        </p>
        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[9px] font-extrabold ${online ? 'bg-emerald-50/90 text-emerald-800' : 'bg-amber-50/90 text-amber-800'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-emerald-500' : 'bg-amber-500'}`} />{t(lang, online ? 'online' : 'offline')}
        </span>
      </div>}
    </div>
  </header>;
}
