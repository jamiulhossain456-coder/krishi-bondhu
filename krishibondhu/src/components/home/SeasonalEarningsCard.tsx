import { useRef, useState, type KeyboardEvent } from 'react';
import { TrendingUp, WalletCards } from 'lucide-react';
import type { Language } from '../../types';

interface CropEarning {
  id: string;
  nameBn: string;
  nameEn: string;
  axisLines: [string, string?];
  profit: number;
  growth: number;
  traditional: number;
  image: string;
}

const IMAGE_BASE_URL = `${import.meta.env.BASE_URL}images/`;

const CROPS: CropEarning[] = [
  { id: 'boro', nameBn: 'বোরো ধান', nameEn: 'Boro rice', axisLines: ['বোরো ধান'], profit: 5500, growth: 26, traditional: 23500, image: `${IMAGE_BASE_URL}crop-card-boro.jpg` },
  { id: 'potato', nameBn: 'আলু', nameEn: 'Potato', axisLines: ['আলু'], profit: 4650, growth: 31, traditional: 17000, image: `${IMAGE_BASE_URL}crop-card-potato.jpg` },
  { id: 'vegetables', nameBn: 'টমেটো ও সবজি', nameEn: 'Tomato & vegetables', axisLines: ['টমেটো ও', 'সবজি'], profit: 3900, growth: 29, traditional: 13000, image: `${IMAGE_BASE_URL}crop-card-vegetables.jpg` },
  { id: 'maize', nameBn: 'ভুট্টা', nameEn: 'Maize', axisLines: ['ভুট্টা'], profit: 2700, growth: 20, traditional: 15000, image: `${IMAGE_BASE_URL}crop-card-maize.jpg` },
  { id: 'mustard', nameBn: 'সরিষা', nameEn: 'Mustard', axisLines: ['সরিষা'], profit: 1700, growth: 14, traditional: 9500, image: `${IMAGE_BASE_URL}crop-card-mustard.jpg` },
];

const CHART = { bottom: 238, top: 42, maxValue: 32000, maxProfit: 6000 };
const BAR_X = [82, 151, 220, 289, 358];
const BAR_WIDTH = 30;

const formatMoney = (value: number) => value.toLocaleString('en-US');
const cropTotal = CROPS.reduce((sum, crop) => sum + crop.profit, 0);
const averageGrowth = Math.round(CROPS.reduce((sum, crop) => sum + crop.growth, 0) / CROPS.length);

function getTrendY(profit: number): number {
  return CHART.bottom - (profit / CHART.maxProfit) * 112;
}

function getSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (!points.length) return '';
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const middleX = (previous.x + current.x) / 2;
    const middleY = (previous.y + current.y) / 2;
    path += ` Q ${previous.x} ${previous.y} ${middleX} ${middleY}`;
  }
  const last = points[points.length - 1];
  return `${path} T ${last.x} ${last.y}`;
}

export default function SeasonalEarningsCard({ lang }: { lang: Language }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const graphRefs = useRef<Array<SVGGElement | null>>([]);
  const cropRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = hoveredIndex ?? selectedIndex;
  const activeCrop = CROPS[activeIndex];
  const trendPoints = CROPS.map((crop, index) => ({ x: BAR_X[index], y: getTrendY(crop.profit) }));
  const trendPath = getSmoothPath(trendPoints);

  const selectCrop = (index: number) => {
    setSelectedIndex(index);
    setHoveredIndex(null);
  };

  const handleKeyNavigation = (
    event: KeyboardEvent<SVGGElement | HTMLButtonElement>,
    index: number,
    surface: 'graph' | 'list',
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectCrop(index);
      return;
    }

    const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown'
      ? 1
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
        ? -1
        : 0;
    if (!direction) return;

    event.preventDefault();
    const nextIndex = (index + direction + CROPS.length) % CROPS.length;
    setSelectedIndex(nextIndex);
    setHoveredIndex(nextIndex);
    if (surface === 'graph') graphRefs.current[nextIndex]?.focus();
    else cropRefs.current[nextIndex]?.focus();
  };

  const cropName = (crop: CropEarning) => lang === 'bn' ? crop.nameBn : crop.nameEn;
  const chartTitle = lang === 'bn' ? 'ফসলভিত্তিক বিক্রির তুলনা' : 'Crop-wise sale comparison';
  const panelTitle = lang === 'bn' ? 'ফসলভিত্তিক অতিরিক্ত আয়' : 'Extra gain by crop';

  return (
    <article className="earthy-surface relative isolate min-w-0 overflow-hidden rounded-3xl border shadow-soft">
      <img
        src={`${IMAGE_BASE_URL}seasonal-earnings-crops.svg`}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-contain object-bottom opacity-[.2]"
      />
      <header className="relative z-10 flex items-start justify-between gap-3 p-4 pb-0 sm:p-5 sm:pb-0">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-500">{lang === 'bn' ? 'এই মৌসুমে সম্ভাব্য অতিরিক্ত আয়' : 'Potential extra value this season'}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-3xl font-extrabold tabular-nums tracking-tight text-emerald-800">৳ {formatMoney(cropTotal)}</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              <TrendingUp size={14} /> +{averageGrowth}% <span className="font-medium text-emerald-700/70">{lang === 'bn' ? 'সরাসরি বিক্রির মাধ্যমে' : 'via direct selling'}</span>
            </span>
          </div>
        </div>
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 sm:h-14 sm:w-14">
          <WalletCards size={26} />
        </div>
      </header>

      <div className="relative z-10 grid gap-3 p-4 pt-3 sm:p-5 sm:pt-4 md:grid-cols-12">
        <section className="min-w-0 md:col-span-7" aria-label={chartTitle}>
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold text-slate-800">{chartTitle}</h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 bg-[var(--accent-gold)]" />{lang === 'bn' ? 'প্রচলিত বিক্রি' : 'Traditional'}</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 bg-[var(--accent-sage)]" />{lang === 'bn' ? 'সরাসরি বিক্রির বাড়তি আয়' : 'Direct-sale gain'}</span>
              <span className="hidden items-center gap-1 sm:inline-flex"><i className="w-4 border-t-2 border-dashed border-[var(--accent-gold)]" />{lang === 'bn' ? 'লাভের ধারা' : 'Gain trend'}</span>
            </div>
          </div>

          <div className="relative mt-1">
            <div
              aria-live="polite"
              className="pointer-events-none absolute z-10 w-max max-w-[145px] rounded-xl border border-emerald-100 bg-white/95 px-2.5 py-1.5 text-[10px] shadow-sm transition-all duration-300 ease-out"
              style={{
                left: `clamp(72px, ${(BAR_X[activeIndex] / 440) * 100}%, calc(100% - 72px))`,
                top: `${Math.max(12, (getTrendY(activeCrop.profit) / 300) * 100)}%`,
                transform: 'translate(-50%, -100%)',
              }}
            >
              <span className="block truncate font-bold text-slate-500">{cropName(activeCrop)}</span>
              <span className="font-extrabold tabular-nums text-emerald-800">৳ {formatMoney(activeCrop.profit)} · +{activeCrop.growth}%</span>
            </div>

            <svg
              className="earnings-chart h-auto w-full overflow-visible"
              viewBox="0 0 440 300"
              role="group"
              aria-label={lang === 'bn' ? 'ফসলভিত্তিক বিক্রির বার চার্ট ও লাভের প্রবণতা। বার বাছতে তীর চিহ্ন ব্যবহার করুন।' : 'Crop sale bars and gain trend. Use arrow keys to select crops.'}
            >
              {[0, 10000, 20000, 30000].map((tick) => {
                const y = CHART.bottom - (tick / CHART.maxValue) * (CHART.bottom - CHART.top);
                return (
                  <g key={tick}>
                    <line x1="42" x2="412" y1={y} y2={y} stroke={tick === 0 ? 'var(--border-muted)' : 'rgba(122,130,124,.35)'} strokeWidth={tick === 0 ? '1' : '.75'} />
                    <text x="36" y={y + 4} textAnchor="end" fill="var(--text-light)" fontSize="13" fontWeight="600">
                      {tick === 0 ? '0' : `${tick / 1000}k`}
                    </text>
                  </g>
                );
              })}

              {CROPS.map((crop, index) => {
                const x = BAR_X[index];
                const baseHeight = (crop.traditional / CHART.maxValue) * (CHART.bottom - CHART.top);
                const gainHeight = (crop.profit / CHART.maxValue) * (CHART.bottom - CHART.top);
                const baseY = CHART.bottom - baseHeight;
                const gainY = baseY - gainHeight;
                const isActive = activeIndex === index;
                const saleTotal = crop.traditional + crop.profit;
                return (
                  <g
                    key={crop.id}
                    ref={(node) => { graphRefs.current[index] = node; }}
                    className="earnings-bar-group"
                    role="button"
                    aria-label={`${crop.nameBn}: traditional ৳${formatMoney(crop.traditional)}, direct sale ৳${formatMoney(saleTotal)}, extra gain ৳${formatMoney(crop.profit)}, +${crop.growth}%`}
                    aria-pressed={selectedIndex === index}
                    tabIndex={isActive ? 0 : -1}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onFocus={() => setHoveredIndex(index)}
                    onBlur={() => setHoveredIndex(null)}
                    onClick={() => selectCrop(index)}
                    onKeyDown={(event) => handleKeyNavigation(event, index, 'graph')}
                    style={{ opacity: activeIndex === index ? 1 : 0.58 }}
                  >
                    <title>{`${crop.nameBn} · Traditional ৳${formatMoney(crop.traditional)} · Direct sale ৳${formatMoney(saleTotal)} · Extra ৳${formatMoney(crop.profit)}`}</title>
                    <g className="earnings-bar-stack" style={{ animationDelay: `${index * 70}ms` }}>
                      <rect
                        x={x - BAR_WIDTH / 2}
                        y={baseY}
                        width={BAR_WIDTH}
                        height={baseHeight}
                        fill="var(--accent-gold)"
                      />
                      <rect
                        x={x - BAR_WIDTH / 2}
                        y={gainY}
                        width={BAR_WIDTH}
                        height={gainHeight}
                        fill="var(--accent-sage)"
                      />
                    </g>
                    <text x={x} y={Math.max(CHART.top + 10, gainY - 7)} textAnchor="middle" fill="var(--text-light)" fontSize="10" fontWeight="800">
                      {formatMoney(saleTotal)}
                    </text>
                    <text x={x} y="265" textAnchor="middle" fill="var(--text-light)" fontSize="15" fontWeight="700">
                      <tspan x={x}>{crop.axisLines[0]}</tspan>
                      {crop.axisLines[1] && <tspan x={x} dy="17">{crop.axisLines[1]}</tspan>}
                    </text>
                  </g>
                );
              })}

              <path d={trendPath} className="earnings-trend-line" fill="none" stroke="var(--accent-gold)" strokeWidth="3" strokeDasharray="7 5" strokeLinecap="round" />
              {trendPoints.map((point, index) => (
                <circle
                  key={CROPS[index].id}
                  className="earnings-trend-node"
                  cx={point.x}
                  cy={point.y}
                  r={activeIndex === index ? 6 : 4.5}
                  fill="var(--accent-sage)"
                  stroke="var(--text-light)"
                  strokeWidth="3"
                  style={{ opacity: activeIndex === index ? 1 : 0.7 }}
                />
              ))}
            </svg>
          </div>
        </section>

        <aside className="relative min-w-0 md:col-span-5" aria-label={panelTitle}>
          <h3 className="text-xs font-extrabold text-slate-800">{panelTitle}</h3>
          <div aria-hidden="true" className="pointer-events-none absolute -left-2 top-8 bottom-2 hidden w-1 rounded-full bg-gradient-to-b from-emerald-100 via-emerald-300/70 to-emerald-100 md:block" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[7px] z-10 hidden h-3 w-3 rounded-full border-2 border-white bg-emerald-600 shadow-[0_0_0_3px_rgba(16,185,129,.16)] transition-all duration-300 ease-out md:block"
            style={{ top: `${55 + activeIndex * 68}px` }}
          />
          <div className="mt-2 grid gap-1.5">
            {CROPS.map((crop, index) => {
              const isActive = activeIndex === index;
              const percentFill = `${Math.max(8, (crop.growth / 31) * 100)}%`;
              return (
                <button
                  key={crop.id}
                  ref={(node) => { cropRefs.current[index] = node; }}
                  type="button"
                  aria-pressed={selectedIndex === index}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectCrop(index)}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                  onKeyDown={(event) => handleKeyNavigation(event, index, 'list')}
                  className={`relative isolate flex h-[62px] min-w-0 flex-col justify-center overflow-hidden rounded-xl border px-2.5 text-left transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${isActive ? 'border-emerald-200 bg-emerald-50/90 shadow-sm' : 'border-transparent bg-slate-50/75 hover:border-emerald-100 hover:bg-white'}`}
                >
                  <img
                    src={crop.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-bottom opacity-50"
                  />
                  <span className="relative z-10 flex min-w-0 items-center justify-between gap-1">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <i className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-sage)]" />
                      <span className="truncate text-[11px] font-bold text-slate-700">{cropName(crop)}</span>
                    </span>
                    <span className="shrink-0 text-[11px] font-extrabold tabular-nums text-slate-900">৳ {formatMoney(crop.profit)}</span>
                  </span>
                  <span className="relative z-10 mt-1 flex items-center gap-2 pl-3.5">
                    <span className="shrink-0 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-extrabold tabular-nums text-emerald-800">+{crop.growth}%</span>
                    <span
                      className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-emerald-100"
                      role="progressbar"
                      aria-label={`${crop.nameBn} profit growth`}
                      aria-valuemin={0}
                      aria-valuemax={31}
                      aria-valuenow={crop.growth}
                    >
                      <span className="block h-full rounded-full bg-[var(--accent-sage)] transition-all duration-300 ease-out" style={{ width: percentFill }} />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </article>
  );
}
