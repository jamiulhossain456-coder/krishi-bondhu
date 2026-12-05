import { AlertTriangle, ArrowRight, CheckCircle2, Leaf, ShieldAlert } from 'lucide-react';
import type { Language } from '../../types';
import type { DiseaseRecord, Treatment } from '../../lib/cropDisease';
import { localize } from '../../lib/cropDisease';
import { Card, PrimaryButton, SmallTag } from '../ui';

const copy = {
  en: {
    cure: 'Cure result & generated amount', prevention: 'Prevention & spread control',
    recommendation: 'Recommended treatment', active: 'Active treatment', water: 'Estimated spray water',
    dilution: 'Example dilution per litre', plotAmount: 'Generated amount for this land',
    amountUnavailable: 'Not calculated — verified product-label rates and spray volume are unavailable.', warning: 'Toxicity / crop-burn warning',
    steps: 'How to apply', prepare: 'Prepare & measure', mix: 'Mix in water', check: 'Timing & PPE check',
    spray: 'Field spraying', wait: 'Safe harvest wait (PHI)', noSpray: 'No pesticide mixture is advised for this option.',
    label: 'No treatment amount is shown because verified rates are unavailable. Follow the exact registered product label before use.',
    prepareText: 'Confirm the exact crop, disease, product formulation and registered label before measuring any product.',
    mixText: 'Add product to clean water only as its label directs. Never combine products unless the label explicitly permits it.',
    checkText: 'Use label-required PPE. Spray only in calm, cool weather; avoid rain and high winds.',
    sprayText: 'Calibrate with clean water and wet both leaf surfaces evenly without runoff. Keep people and animals out.',
    waitLabel: (days: number | null) => days === null ? 'No generic interval; check the product label and do not harvest until its PHI is met.' : `${days} days is an illustrative PHI only. Confirm the exact label; never harvest before its stated interval.`,
    noChemical: 'No chemical cure is established for this condition.',
    order: 'Order this treatment from nearby stores',
    localCaution: 'Do not apply a pesticide until its crop registration and exact label directions are verified.',
  },
  bn: {
    cure: 'প্রতিকার ও হিসাব করা পরিমাণ', prevention: 'প্রতিরোধ ও বিস্তার নিয়ন্ত্রণ',
    recommendation: 'প্রস্তাবিত ব্যবস্থাপনা', active: 'নির্বাচিত ব্যবস্থা', water: 'আনুমানিক স্প্রের পানি',
    dilution: 'প্রতি লিটারে উদাহরণ মাত্রা', plotAmount: 'এই জমির জন্য হিসাব করা পরিমাণ',
    amountUnavailable: 'হিসাব করা হয়নি — যাচাইকৃত পণ্যের লেবেল-দর ও স্প্রের পানির পরিমাণ পাওয়া যায়নি।', warning: 'বিষক্রিয়া / ফসল পুড়ে যাওয়ার সতর্কতা',
    steps: 'কীভাবে প্রয়োগ করবেন', prepare: '১. প্রস্তুতি ও মাপ', mix: '২. পানিতে মেশান', check: '৩. সময় ও PPE যাচাই',
    spray: '৪. জমিতে প্রয়োগ', wait: '৫. ফসল তোলার নিরাপদ বিরতি (PHI)', noSpray: 'এই ব্যবস্থার জন্য কীটনাশক মিশ্রণ সুপারিশ করা হয়নি।',
    label: 'যাচাইকৃত মাত্রা পাওয়া যায়নি, তাই কোনো চিকিৎসার পরিমাণ দেখানো হচ্ছে না। ব্যবহারের আগে নির্দিষ্ট নিবন্ধিত পণ্যের লেবেল মানুন।',
    prepareText: 'কোনো পণ্য মাপার আগে নির্দিষ্ট ফসল, রোগ, পণ্যের ফর্মুলেশন ও নিবন্ধিত লেবেল যাচাই করুন।',
    mixText: 'লেবেলের নির্দেশ অনুযায়ী শুধু পরিষ্কার পানিতে পণ্য মেশান। লেবেলে অনুমতি না থাকলে পণ্য মেশাবেন না।',
    checkText: 'লেবেল-নির্ধারিত PPE ব্যবহার করুন। শান্ত ও ঠান্ডা আবহাওয়ায় স্প্রে করুন; বৃষ্টি বা জোর বাতাস এড়ান।',
    sprayText: 'পরিষ্কার পানি দিয়ে স্প্রেয়ার পরীক্ষা করে পাতার দুই পাশে সমানভাবে দিন; পানি গড়িয়ে পড়তে দেবেন না। মানুষ ও পশু দূরে রাখুন।',
    waitLabel: (days: number | null) => days === null ? 'সাধারণ বিরতি নির্ধারিত নেই; পণ্যের লেবেল যাচাই করুন এবং PHI পূর্ণ হওয়ার আগে ফসল তুলবেন না।' : `${days} দিন শুধু উদাহরণ PHI। নির্দিষ্ট লেবেল যাচাই করুন; লেবেলের সময়ের আগে ফসল তুলবেন না।`,
    noChemical: 'এই অবস্থার জন্য কোনো নিরাময়কারী রাসায়নিক নিশ্চিত নয়।',
    order: 'নিকটস্থ দোকান থেকে এই উপকরণ অর্ডার করুন',
    localCaution: 'পণ্যের ফসল-নিবন্ধন ও নির্দিষ্ট লেবেল যাচাই না করে কীটনাশক প্রয়োগ করবেন না।',
  },
} as const;

export default function TreatmentAdvice({
  lang, disease, treatment, landText, onOrder,
}: {
  lang: Language;
  disease: DiseaseRecord;
  treatment: Treatment;
  landText: string;
  onOrder?: () => void;
}) {
  const text = copy[lang];
  const chemical = treatment.unit !== 'none';
  const steps = [
    { title: text.prepare, detail: chemical ? `${text.prepareText} ${landText}.` : localize(treatment.notes, lang) },
    { title: text.mix, detail: chemical ? text.mixText : text.noSpray },
    { title: text.check, detail: text.checkText },
    { title: text.spray, detail: chemical ? `${text.sprayText} ${localize(treatment.repeat, lang)}` : localize(treatment.notes, lang) },
    { title: text.wait, detail: text.waitLabel(treatment.phiDays) },
  ];

  return <Card className="overflow-hidden">
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
      <div>
        <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-emerald-700">{text.active}</p>
        <h4 className="mt-1 text-base font-extrabold text-slate-900">{treatment.name}</h4>
        <p className="mt-1 text-xs text-slate-500">{treatment.activeIngredient} · {localize(treatment.type, lang)}</p>
      </div>
      <SmallTag tone={chemical ? 'blue' : 'green'}>{chemical ? text.recommendation : (lang === 'bn' ? 'রাসায়নিকবিহীন বিকল্প' : 'Non-chemical option')}</SmallTag>
    </div>

    <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-2">
      <section className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
        <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-emerald-800"><CheckCircle2 size={16} /></span><h5 className="text-sm font-extrabold text-emerald-950">{text.cure}</h5></div>
        <div className="mt-4 grid gap-2">
          <AmountRow label={text.water} value={chemical ? text.amountUnavailable : text.noSpray} />
          <AmountRow label={text.dilution} value={chemical ? text.amountUnavailable : text.noSpray} />
          <AmountRow label={text.plotAmount} value={chemical ? text.amountUnavailable : text.noSpray} />
        </div>
        {chemical ? <p className="mt-3 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-950"><AlertTriangle size={15} className="mt-0.5 shrink-0" /><span><strong>{text.warning}: </strong>{text.label}</span></p> : <p className="mt-3 rounded-xl border border-sky-100 bg-sky-50 p-3 text-xs leading-5 text-sky-900">{text.noChemical}</p>}
        <p className="mt-3 text-xs leading-5 text-slate-600">{localize(treatment.notes, lang)}</p>
      </section>

      <section className="rounded-2xl border border-lime-100 bg-lime-50/60 p-4">
        <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-lime-800"><Leaf size={16} /></span><h5 className="text-sm font-extrabold text-lime-950">{text.prevention}</h5></div>
        <p className="mt-3 text-sm leading-6 text-lime-950/85">{localize(disease.prevention, lang)}</p>
        <p className="mt-3 rounded-xl border border-white/80 bg-white/75 p-3 text-xs leading-5 text-slate-600">{localize(treatment.notes, lang)}</p>
        <p className="mt-3 flex gap-2 text-[11px] leading-5 text-amber-900"><ShieldAlert size={14} className="mt-0.5 shrink-0" />{text.localCaution}</p>
      </section>
    </div>

    <section className="border-t border-slate-100 px-4 py-4 sm:px-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h5 className="text-sm font-extrabold text-slate-900">{text.steps}</h5>
        <SmallTag tone="slate">{text.order}</SmallTag>
      </div>
      <ol className="grid gap-3 sm:grid-cols-5">
        {steps.map((step, index) => <li key={step.title} className="relative min-w-0 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
          <span className="mb-2 grid h-8 w-8 place-items-center rounded-full bg-emerald-800 text-xs font-extrabold text-white">{index + 1}</span>
          <p className="text-xs font-extrabold leading-4 text-slate-800">{step.title}</p>
          <p className="mt-1.5 text-[11px] leading-5 text-slate-600">{step.detail}</p>
          {index < steps.length - 1 && <ArrowRight size={17} className="absolute -right-2.5 top-4 z-10 rotate-90 rounded-full bg-white text-emerald-700 sm:rotate-0" />}
        </li>)}
      </ol>
      {chemical && onOrder && <PrimaryButton onClick={onOrder} className="mt-4 w-full sm:w-auto"><Leaf size={15} />{text.order}</PrimaryButton>}
    </section>
  </Card>;
}

function AmountRow({ label, value, highlight = false, warning = false }: { label: string; value: string; highlight?: boolean; warning?: boolean }) {
  const style = warning ? 'border-amber-100 bg-amber-50 text-amber-950' : highlight ? 'border-emerald-200 bg-white text-emerald-900' : 'border-white bg-white/75 text-slate-800';
  return <div className={`flex items-start justify-between gap-3 rounded-xl border p-3 ${style}`}>
    <span className="text-[11px] leading-4 text-slate-600">{label}</span>
    <strong className="shrink-0 text-right text-xs">{value}</strong>
  </div>;
}
