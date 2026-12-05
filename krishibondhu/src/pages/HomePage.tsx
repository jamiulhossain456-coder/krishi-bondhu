import { lazy, Suspense, useRef } from 'react';
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Leaf, ShieldCheck, Sprout, WalletCards } from 'lucide-react';
import type { Language, TabKey } from '../types';
import { t } from '../lib/i18n';
import { marketPrices } from '../data/mockData';
import LiveWeatherWidget from '../components/weather/LiveWeatherWidget';
import SeasonalEarningsCard from '../components/home/SeasonalEarningsCard';
import FarmTaskBoard from '../components/home/FarmTaskBoard';
import ServiceShowcase from '../components/home/ServiceShowcase';
import { Card, SmallTag } from '../components/ui';
import type { SessionUser } from '../lib/auth';

const HeroPlanetCanvas = lazy(() => import('../components/3d/HeroPlanetCanvas'));
const MARKET_MARQUEE_DURATION_MS = 42_000;

export default function HomePage({ lang, onNavigate, online, onToast, currentUser }: { lang: Language; onNavigate: (tab: TabKey) => void; online: boolean; onToast: (message: string) => void; currentUser: SessionUser | null }) {
  const marketTrackRef = useRef<HTMLDivElement>(null);
  const marketViewportRef = useRef<HTMLDivElement>(null);

  const moveMarketTrack = (direction: -1 | 1) => {
    const track = marketTrackRef.current;
    const viewport = marketViewportRef.current;
    if (!track || !viewport) return;

    const group = track.firstElementChild;
    const animation = track.getAnimations()[0];
    if (animation) {
      const currentTime = Number(animation.currentTime ?? 0);
      const stepDuration = MARKET_MARQUEE_DURATION_MS / marketPrices.length;
      animation.currentTime = ((currentTime + direction * stepDuration) % MARKET_MARQUEE_DURATION_MS + MARKET_MARQUEE_DURATION_MS) % MARKET_MARQUEE_DURATION_MS;
      return;
    }

    if (group) {
      const stepWidth = group.getBoundingClientRect().width / marketPrices.length;
      viewport.scrollBy({ left: direction * stepWidth, behavior: 'auto' });
    }
  };

  const renderMarketCardSet = (isDuplicate: boolean) => (
    <div aria-hidden={isDuplicate || undefined} className={`flex shrink-0 gap-4 py-2 pr-4 ${isDuplicate ? 'market-price-duplicate' : ''}`}>
      {marketPrices.map((item) => <Card key={`${isDuplicate ? 'duplicate-' : ''}${item.id}`} className="w-[min(88vw,360px)] shrink-0 p-4 transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5">
        <div className="flex items-start justify-between gap-2"><div><div className="text-sm font-extrabold text-slate-900">{lang === 'bn' ? item.nameBn : item.name}</div><div className="mt-1 text-xs text-slate-400">{item.region} <span className="mx-1">·</span> {lang === 'bn' ? 'আজকের দর' : 'Today'}</div></div><span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--accent-gold-soft)] px-2 py-1 text-[11px] font-extrabold text-[var(--accent-gold)]"><ArrowUpRight size={12} />+{item.delta}%</span></div>
        <div className="my-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-[var(--surface-inner)] p-3"><div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{t(lang, 'local')}</div><div className="mt-1 text-xl font-extrabold text-[var(--text-primary)]">৳{item.local}</div><div className="text-[10px] text-[var(--text-secondary)]">{item.unit}</div></div>
            <div className="rounded-xl bg-[var(--surface-inner-muted)] p-3"><div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">{t(lang, 'direct')}</div><div className="mt-1 text-xl font-extrabold text-[var(--accent-gold)]">৳{item.direct}</div><div className="text-[10px] text-[var(--text-secondary)]">{item.unit}</div></div>
        </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-mint-bright)]"><ArrowDownRight size={14} className="rotate-180" />{t(lang, 'extra')}</div>
      </Card>)}
    </div>
  );

  return <div className="space-y-5 animate-float-in">
    <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-[#B7DDB0] px-5 py-5 shadow-soft sm:px-7 sm:py-6">
      <div className="absolute -right-8 -top-8 h-44 w-44 rounded-full border border-emerald-900/10" /><div className="absolute -right-2 -top-2 h-32 w-32 rounded-full border border-emerald-900/10" />
      <div className="absolute bottom-0 right-12 text-emerald-900 opacity-[.05]"><Sprout size={120} strokeWidth={1} /></div>
      <div className="relative z-10 grid items-center gap-2 md:min-h-[17rem] md:grid-cols-[minmax(0,1.2fr)_minmax(12rem,.8fr)] md:gap-0">
        <div className="mx-auto flex max-w-3xl -translate-y-1 flex-col items-center text-center md:mx-0 md:-translate-y-3">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2"><SmallTag tone="green"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{online ? t(lang, 'online') : t(lang, 'offline')}</SmallTag><SmallTag tone="slate"><ShieldCheck size={12} /> KrishiBondhu verified demo</SmallTag></div>
          <p className="text-center text-sm font-medium text-[#355B45]">
            {lang === 'bn'
              ? `আসসালামু আলাইকুম, ${currentUser?.fullName ?? 'রহিম মিয়া'} — ${currentUser?.location?.address || 'বগুড়া সদর'}`
              : `${lang === 'en' && currentUser?.fullName ? `Assalamu Alaikum, ${currentUser.fullName}` : t(lang, 'greeting')} — ${currentUser?.location?.address || t(lang, 'location')}`}
          </p>
          <h1 className={`mt-2 text-3xl font-black leading-tight tracking-tight text-[#26352D] sm:text-4xl ${lang === 'bn' ? 'font-bangla' : ''}`}>{t(lang, 'homeTitle')}</h1>
          <p className="mt-2 max-w-xl text-center text-base font-medium leading-7 text-[#355B45]">{t(lang, 'homeSub')}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3"><button onClick={() => onNavigate('doctor')} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-900"><Leaf size={16} /> {t(lang, 'doctorAction')} <ArrowUpRight size={15} /></button><span className="text-xs font-medium text-[#355B45]"><span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-lime-500" />{lang === 'bn' ? 'আজকের কাজের সারাংশ প্রস্তুত' : 'Today’s farm snapshot is ready'}</span></div>
        </div>
        <div className="mx-auto h-28 w-full max-w-28 translate-y-1 md:h-52 md:max-w-[240px] md:translate-y-8">
          <Suspense fallback={<div className="mx-auto aspect-square h-full rounded-full bg-gradient-to-br from-sky-400/80 via-cyan-700 to-slate-950/70 shadow-[0_0_50px_rgba(52,211,153,.22)]" />}>
            <HeroPlanetCanvas />
          </Suspense>
        </div>
      </div>
    </section>

    <section className="grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
      <LiveWeatherWidget lang={lang} variant="full" />
      <SeasonalEarningsCard lang={lang} />
    </section>

    <FarmTaskBoard lang={lang} onToast={onToast} />

    <section>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">FASHOL-INSPIRED MARKET SIGNAL</p>
          <h2 className={`text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl ${lang === 'bn' ? 'font-bangla' : ''}`}>{t(lang, 'marketTitle')}</h2>
          <p className="mt-1 text-sm leading-5 text-slate-500">{t(lang, 'marketSub')}</p>
        </div>
        <div className="self-end sm:self-auto"><SmallTag tone="green"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> {lang === 'bn' ? '২০০ বাজার' : '200 markets'}</SmallTag></div>
      </div>
      <div className="market-price-carousel flex items-center gap-2">
        <button type="button" aria-label={lang === 'bn' ? 'আগের বাজারদর দেখুন' : 'Show previous market prices'} onClick={() => moveMarketTrack(-1)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-emerald-100 bg-white/95 text-emerald-800 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <div
          ref={marketViewportRef}
          className="market-price-viewport relative min-w-0 flex-1"
          role="region"
          aria-label={lang === 'bn' ? 'স্থানীয় বাজার ও সরাসরি হাবের ফসলের দাম' : 'Crop prices at local markets and direct hubs'}
          tabIndex={0}
        >
          <div ref={marketTrackRef} className="market-price-track">
            {renderMarketCardSet(false)}
            {renderMarketCardSet(true)}
          </div>
          <div aria-hidden="true" className="carousel-edge-fade-left pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-12" />
          <div aria-hidden="true" className="carousel-edge-fade-right pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-12" />
        </div>
        <button type="button" aria-label={lang === 'bn' ? 'পরের বাজারদর দেখুন' : 'Show next market prices'} onClick={() => moveMarketTrack(1)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-emerald-100 bg-white/95 text-emerald-800 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-3 text-[11px] leading-5 text-slate-400">{lang === 'bn' ? 'দামগুলো ডেমো উদাহরণ; বাজারে বিক্রির আগে ক্রেতা ও হাবের দর নিশ্চিত করুন।' : 'Illustrative demo prices, not a live feed. Confirm the buyer and hub price before accepting an order.'}</p>
    </section>

    <ServiceShowcase lang={lang} onNavigate={onNavigate} />

    <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><ShieldCheck size={22} /></div><div><p className="font-extrabold text-slate-900">{lang === 'bn' ? 'আপনার কৃষি পরিচিতি যাচাইকৃত' : 'Your farmer profile is verified'}</p><p className="mt-1 text-xs text-slate-500">{lang === 'bn' ? 'বগুড়া সদর · ১.৮ বিঘা আলু · মৌসুম ২০২৬' : 'Bogura Sadar · 1.8 bigha potato · 2026 season'}</p></div></div>
      <button onClick={() => onToast(lang === 'bn' ? 'প্রোফাইলের ডেমো বিবরণ খোলা হয়েছে।' : 'Demo farmer profile details opened.')} className="self-start rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 sm:self-auto">{lang === 'bn' ? 'প্রোফাইল দেখুন' : 'View profile'}</button>
    </Card>
  </div>;
}
