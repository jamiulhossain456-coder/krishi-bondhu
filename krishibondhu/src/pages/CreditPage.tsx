import { BadgeCheck, Banknote, CalendarClock, Calculator, CheckCircle2, CircleDollarSign, CreditCard, ChevronDown, ClipboardList, FileCheck2, HandCoins, LockKeyhole, Scale, ShieldCheck, Sprout, Wallet } from 'lucide-react';
import type { Language } from '../types';
import { hasUserRole, type SessionUser } from '../lib/auth';
import { t } from '../lib/i18n';
import ProgressBar from '../components/ProgressBar';
import { Card, PrimaryButton, SmallTag } from '../components/ui';
import AgriculturalLoan from '../components/credit/AgriculturalLoan';
import { LOAN_OFFERS, MAX_ELIGIBLE_LIMIT, PLATFORM_CONFIRMATION_CHARGE } from '../lib/agriculturalLoans';

function QrDemo() {
  const blocks = Array.from({ length: 225 }, (_, index) => {
    const row = Math.floor(index / 15); const col = index % 15;
    const inFinder = (r: number, c: number, top: number, left: number) => r >= top && r < top + 5 && c >= left && c < left + 5;
    const finderFill = (r: number, c: number, top: number, left: number) => {
      const rr = r - top; const cc = c - left;
      return rr === 0 || rr === 4 || cc === 0 || cc === 4 || (rr >= 2 && rr <= 2 && cc >= 2 && cc <= 2);
    };
    const finder = inFinder(row, col, 0, 0) || inFinder(row, col, 0, 10) || inFinder(row, col, 10, 0);
    const finderBlack = (inFinder(row, col, 0, 0) && finderFill(row, col, 0, 0)) || (inFinder(row, col, 0, 10) && finderFill(row, col, 0, 10)) || (inFinder(row, col, 10, 0) && finderFill(row, col, 10, 0));
    const randomDark = ((row * 7 + col * 11 + row * col) % 5 === 0) || ((row + col) % 7 === 0);
    return <span key={index} className={`aspect-square rounded-[1px] ${finder ? (finderBlack ? 'bg-emerald-950' : 'bg-white') : randomDark ? 'bg-emerald-950' : 'bg-white'}`} />;
  });
  return <div className="grid w-32 gap-[2px] rounded-lg border border-emerald-100 bg-white p-2" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }} aria-label="Decorative demo voucher QR code">{blocks}</div>;
}

export default function CreditPage({ lang, medicineName, medicineLoaded, onIncludeMedicine, voucherActive, onActivate, onToast, currentUser, onOpenAuth }: { lang: Language; medicineName: string; medicineLoaded: boolean; onIncludeMedicine: () => void; voucherActive: boolean; onActivate: () => void; onToast: (message: string) => void; currentUser: SessionUser | null; onOpenAuth: () => void }) {
  const score = 740;
  const hasLoanAccess = hasUserRole(currentUser, 'farmer') || hasUserRole(currentUser, 'buyer');
  const includeMedicine = () => {
    if (!hasLoanAccess) { onOpenAuth(); return; }
    onIncludeMedicine();
  };
  const activateVoucher = () => {
    if (!hasLoanAccess) { onOpenAuth(); return; }
    if (!medicineLoaded) onIncludeMedicine();
    onActivate();
  };
  return <div className="space-y-6 animate-float-in">
    <LoanWelcome lang={lang} />
    <LoanProcess lang={lang} />
    <AgriculturalLoan key={currentUser?.id ?? 'guest'} lang={lang} currentUser={currentUser} onOpenAuth={onOpenAuth} />
    <TrusteeShowcase lang={lang} />
    <LoanPolicy lang={lang} />
    <details className="group rounded-2xl border border-slate-200 bg-white shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-5"><div><h3 className="text-sm font-extrabold text-slate-900">{lang === 'bn' ? 'আগের ইনপুট ভাউচার ও কৃষি স্কোর ডেমো' : 'Existing input voucher & farm score demo'}</h3><p className="mt-1 text-xs text-slate-500">{lang === 'bn' ? 'আগের ভাউচার ও ব্যাখ্যাযোগ্য কৃষি-স্কোর সুবিধা এখানেও রাখা হয়েছে।' : 'The previous voucher and explainable farm-score tools remain available here.'}</p></div><ChevronDown size={17} className="shrink-0 text-slate-500 transition group-open:rotate-180" /></summary>
    <div className="grid gap-5 xl:grid-cols-[1.05fr_.95fr]">
      <div className="space-y-5">
        <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-5 text-white shadow-lift sm:p-6">
          <div className="absolute -right-8 -top-12 h-44 w-44 rounded-full border border-white/10" /><div className="absolute -right-1 -top-5 h-32 w-32 rounded-full border border-white/10" />
          <div className="relative z-10 flex items-start justify-between gap-3"><div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-emerald-100"><Wallet size={14} /> KrishiBondhu Credit</div><p className="mt-4 text-sm font-medium text-emerald-100">{t(lang, 'preapproved')}</p><p className="mt-1 text-4xl font-extrabold tracking-tight">৳5,000</p><p className="mt-2 text-xs text-emerald-100/75">{lang === 'bn' ? 'যাচাইকৃত বীজ, সার ও ফসল সুরক্ষার উপকরণে' : 'For verified seeds, fertilizer and crop protection inputs'}</p></div><div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/20 bg-white/10"><CircleDollarSign size={24} /></div></div>
          <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-lime-300 px-3 py-1.5 text-xs font-extrabold text-emerald-950"><ShieldCheck size={14} /> {t(lang, 'noCollateral')}</span><span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"><BadgeCheck size={14} /> Partner-backed demo</span></div>
          <div className="relative z-10 mt-5 border-t border-white/15 pt-4"><div className="flex items-center justify-between text-xs text-emerald-100"><span>{lang === 'bn' ? 'ব্যবহারযোগ্য সীমা' : 'Available credit'}</span><strong className="text-white">৳5,000 / ৳5,000</strong></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full w-full rounded-full bg-lime-300" /></div><p className="mt-2 text-[10px] text-emerald-100/70">{lang === 'bn' ? 'এই প্রোটোটাইপে কোনো বাস্তব ঋণ বিতরণ হয় না।' : 'No real funds are disbursed in this prototype.'}</p></div>
        </Card>
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3"><div><h3 className="text-base font-extrabold text-slate-900">{t(lang, 'score')}</h3><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">{t(lang, 'scoreHint')}</p></div><SmallTag tone="blue">WeGro-style</SmallTag></div>
          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative grid h-40 w-40 shrink-0 place-items-center rounded-full" style={{ background: 'conic-gradient(#15803d 0deg 313deg, #e5eee8 313deg 360deg)' }}>
              <div className="grid h-[126px] w-[126px] place-items-center rounded-full bg-white text-center shadow-inner"><div><div className="text-3xl font-extrabold tracking-tight text-emerald-900">{score}</div><div className="text-xs font-semibold text-slate-400">/ 850</div><div className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">Good standing</div></div></div>
            </div>
            <div className="w-full space-y-4">
              <ProgressBar label={t(lang, 'cashflow')} value={92} detail="92%" />
              <ProgressBar label={t(lang, 'yield')} value={85} color="bg-teal-500" detail="85%" />
              <ProgressBar label={t(lang, 'weatherRisk')} value={36} color="bg-amber-400" detail={t(lang, 'lowMedium')} />
            </div>
          </div>
          <div className="mt-5 flex gap-3 rounded-2xl bg-slate-50 p-4"><CalendarClock size={18} className="mt-0.5 shrink-0 text-emerald-800" /><p className="text-xs leading-5 text-slate-600">{lang === 'bn' ? 'স্কোরের প্রতিটি সংকেত ব্যাখ্যাযোগ্য। অনুমতির বাইরে ব্যক্তিগত লেনদেনের তথ্য দেখা হয় না; বাস্তব ঋণদাতার নীতি ও সম্মতি প্রয়োজন।' : 'Each score signal is designed to be explainable. A real lender would require explicit consent, a transparent policy and secure access to permitted data.'}</p></div>
        </Card>
      </div>
      <div className="space-y-5">
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-700">CLOSED-LOOP INPUT CREDIT</p><h3 className="mt-1 text-lg font-extrabold text-slate-900">{t(lang, 'voucher')}</h3></div><div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-800"><CreditCard size={20} /></div></div></div>
          <div className="p-5 sm:p-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-4">
              <div className="flex items-start gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-lime-50 text-lime-800"><Sprout size={22} /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-extrabold text-slate-900">{medicineName}</p>{medicineLoaded && <SmallTag tone="green"><CheckCircle2 size={11} /> {lang === 'bn' ? 'ফসল ডাক্তারের কাছ থেকে' : 'From crop doctor'}</SmallTag>}</div><p className="mt-1 text-xs text-slate-500">{lang === 'bn' ? 'ডেমো উপকরণ · মূল্য ও স্থানীয় নিবন্ধন বিক্রেতার কাছে যাচাই করুন' : 'Demo input · confirm current price and local registration with the seller'}</p></div><p className="shrink-0 text-lg font-extrabold text-slate-900">৳650</p></div>
              <div className="my-4 h-px bg-slate-100" /><div className="space-y-3 text-sm"><div className="flex justify-between gap-3"><span className="text-slate-500">{lang === 'bn' ? 'উপকরণের মূল্য' : 'Input subtotal'}</span><span className="font-bold text-slate-800">৳650</span></div><div className="flex justify-between gap-3"><span className="text-slate-500">{t(lang, 'serviceFee')}</span><span className="font-bold text-slate-800">৳15</span></div><div className="flex justify-between gap-3 border-t border-dashed border-slate-200 pt-3"><span className="font-extrabold text-slate-900">{lang === 'bn' ? 'মোট ভাউচার মূল্য' : 'Total voucher value'}</span><span className="text-lg font-extrabold text-emerald-800">৳665</span></div></div>
            </div>
            <div className="mt-4 flex gap-3 rounded-2xl border border-sky-100 bg-sky-50/70 p-4"><Banknote size={19} className="mt-0.5 shrink-0 text-sky-800" /><div><p className="text-sm font-bold text-sky-950">{t(lang, 'deduction')}</p><p className="mt-1 text-xs leading-5 text-sky-900/75">{t(lang, 'deductionText')}</p></div></div>
            {!medicineLoaded && <button onClick={includeMedicine} className="mt-4 w-full rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100">{t(lang, 'includeMedicine')}</button>}
            <PrimaryButton onClick={activateVoucher} className="mt-4 w-full" disabled={voucherActive}>{voucherActive ? <><CheckCircle2 size={16} /> {t(lang, 'activated')}</> : t(lang, 'activate')}</PrimaryButton>
          </div>
        </Card>
        {voucherActive ? <Card className="animate-float-in p-5 sm:p-6"><div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start"><QrDemo /><div className="min-w-0 flex-1"><SmallTag tone="green"><CheckCircle2 size={12} /> {t(lang, 'activated')}</SmallTag><h3 className="mt-2 text-xl font-extrabold text-slate-900">{t(lang, 'code')}</h3><p className="mt-1 text-lg font-extrabold tracking-wide text-emerald-800">#KB-VCH-892</p><p className="mt-2 text-xs leading-5 text-slate-500">{lang === 'bn' ? 'এই কোডটি শুধু লোকাল ডেমোর জন্য তৈরি।' : 'This code is generated locally for the prototype only.'}</p><p className="mt-2 text-[10px] font-bold text-amber-700">{t(lang, 'qrNote')}</p><button onClick={() => { if (!hasLoanAccess) { onOpenAuth(); return; } navigator.clipboard?.writeText('#KB-VCH-892'); onToast(lang === 'bn' ? 'ভাউচার কোড কপি করা হয়েছে।' : 'Voucher code copied.'); }} className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">{lang === 'bn' ? 'কোড কপি করুন' : 'Copy voucher code'}</button></div></div></Card> : <Card className="p-5"><div className="flex items-start gap-3"><ShieldCheck size={20} className="mt-0.5 text-emerald-700" /><div><p className="font-extrabold text-slate-900">{lang === 'bn' ? 'পার্টনার যাচাই ও স্বচ্ছতা' : 'Partner checks & transparency'}</p><p className="mt-1 text-sm leading-5 text-slate-500">{lang === 'bn' ? 'ভাউচার শুধু অনুমোদিত ডিপোতে রিডিম হবে। ফি এবং পরিশোধের সময় আগে থেকেই দেখানো হয়।' : 'Vouchers are restricted to approved depots. Fees and repayment timing are shown before activation.'}</p></div></div></Card>}
      </div>
    </div>
    </details>
  </div>;
}

const trustees = ['Trustee 01', 'Trustee 02', 'Trustee 03', 'Trustee 04', 'Trustee 05'];

function TrusteeShowcase({ lang }: { lang: Language }) {
  return <section aria-labelledby="trustees-title" className="overflow-hidden py-3">
    <div className="mb-5 text-center">
      <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">{lang === 'bn' ? 'নেতৃত্ব ও সহযোগিতা' : 'Leadership & support'}</p>
      <h2 id="trustees-title" className="font-bangla mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{lang === 'bn' ? 'আমাদের বিশ্বস্ত অভিভাবক ও ট্রাস্টি' : 'Our trusted patrons and trustees'}</h2>
      <p className="font-bangla mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-500">{lang === 'bn' ? 'যাঁদের অভিজ্ঞতা, নেতৃত্ব ও সহযোগিতায় কৃষকের আর্থিক উন্নয়নের যাত্রা এগিয়ে চলছে।' : 'Their experience, leadership and support help advance farmers’ financial wellbeing.'}</p>
    </div>
    <div className="trustee-marquee" role="region" aria-label={lang === 'bn' ? 'ট্রাস্টি পরিচিতি' : 'Trustee profiles'}>
      <div className="trustee-track">
        {[0, 1].map((copyIndex) => <div className="trustee-group" key={copyIndex} aria-hidden={copyIndex === 1}>
          {trustees.map((name) => <article key={`${copyIndex}-${name}`} className="trustee-card">
            <div className="censored-profile"><span className="censored-mosaic" /><span className="privacy-lock"><LockKeyhole size={13} /></span></div>
            <div className="min-w-0"><h3 className="text-sm font-extrabold text-slate-800">{name}</h3><p className="mt-0.5 text-xs text-slate-500">{lang === 'bn' ? 'পরিচয় গোপন রাখা হয়েছে' : 'Identity kept private'}</p></div>
          </article>)}
        </div>)}
      </div>
    </div>
  </section>;
}

function LoanPolicy({ lang }: { lang: Language }) {
  const bn = lang === 'bn';
  const policies = [
    { icon: Sprout, title: bn ? 'যোগ্যতা ও কৃষিকাজ' : 'Eligibility & farming', lines: bn ? [
      'এটি ডেমো; প্রকৃত ঋণযোগ্যতা নির্ধারণ করে না। আবেদন এগোতে ক্রেতা বা কৃষক অ্যাকাউন্টে লগইন ও ডেমো যাচাইকরণ লাগে।',
      'প্রস্তাবে বীজ ও উপকরণ, সার, ফসল সুরক্ষা, সেচ/যন্ত্রপাতি এবং ফসল-পরবর্তী কাজের উদ্দেশ্য আছে।',
      'ফসল, জমির পরিমাণ ও একক, ফসলের পর্যায়, সম্ভাব্য সংগ্রহের তারিখ ও আবহাওয়ার পূর্বাভাস ইনপুট হিসেবে লাগে। ডকুমেন্টের তালিকা নির্দিষ্ট করা নেই।',
    ] : [
      'This is a demo and does not determine real loan eligibility. Continuing requires a signed-in Buyer or Farmer account and demo verification.',
      'Purposes shown include seeds and inputs, fertilizer, crop protection, irrigation or equipment, and harvest or post-harvest costs.',
      'The form asks for crop, cultivated land area and unit, crop stage, expected harvest date and a weather outlook. No document list is specified.',
    ] },
    { icon: Wallet, title: bn ? 'ঋণের পরিমাণ ও প্রস্তাব' : 'Loan amount & offers', lines: bn ? [
      `প্রস্তাবভেদে সীমা ৳${Math.min(...LOAN_OFFERS.map((offer) => offer.minAmount)).toLocaleString('bn-BD')}–৳${Math.max(...LOAN_OFFERS.map((offer) => offer.maxAmount)).toLocaleString('bn-BD')}; ডেমো আবেদনসীমা ৳${MAX_ELIGIBLE_LIMIT.toLocaleString('bn-BD')}। উভয় সীমা মেলাতে হবে।`,
      'প্রতিটি প্রস্তাবের নিজস্ব পরিমাণ, উদ্দেশ্য, ফসল ও মেয়াদের শর্ত আছে; ক্যালকুলেটরে মিল থাকা প্রস্তাব দেখায়।',
      'এখানে কোনো অর্থ বিতরণ হয় না। দেখানো পরিশোধ-হিসাব অনুমানমাত্র, অনুমোদন বা বিতরণের নিশ্চয়তা নয়।',
    ] : [
      `Offer ranges vary from ৳${Math.min(...LOAN_OFFERS.map((offer) => offer.minAmount)).toLocaleString('en-BD')} to ৳${Math.max(...LOAN_OFFERS.map((offer) => offer.maxAmount)).toLocaleString('en-BD')}; the demo application cap is ৳${MAX_ELIGIBLE_LIMIT.toLocaleString('en-BD')}. Both limits apply.`,
      'Each offer has its own amount, purpose, crop and term conditions; the calculator shows matching offers.',
      'No funds are disbursed here. Estimates are illustrative and do not guarantee approval or disbursement.',
    ] },
    { icon: Calculator, title: bn ? 'সুদ, চার্জ ও পরিশোধ' : 'Interest, charges & repayment', lines: bn ? [
      `প্রস্তাব অনুযায়ী বার্ষিক সরল সুদের ডেমো হার ${[...new Set(LOAN_OFFERS.map((offer) => offer.annualInterestPercent))].sort((a, b) => a - b).map((rate) => `${rate}%`).join(', ')}।`,
      `ডেমো হিসাবের নিশ্চিতকরণ চার্জ ৳${PLATFORM_CONFIRMATION_CHARGE.toLocaleString('bn-BD')}; কিস্তির অতিরিক্ত চার্জ ৳০। মানক মেয়াদের পরে প্রতি অতিরিক্ত মাসে মূল টাকার ১% এক্সটেনশন চার্জ দেখানো হয়।`,
      'প্রস্তাবভেদে মানক মেয়াদ ৬–১৮ মাস এবং সর্বোচ্চ বর্ধিত মেয়াদ ১৮–৩০ মাস। মাসিক কিস্তি, ফসল-সংযুক্ত সর্বোচ্চ ৩ কিস্তি, অথবা এককালীন পরিশোধ দেখা যেতে পারে।',
      'হার ও চার্জগুলো কেবল প্রোটোটাইপের উদাহরণ, কোনো বাস্তব ঋণদাতার নীতি নয়।',
    ] : [
      `Illustrative simple annual rates vary by offer: ${[...new Set(LOAN_OFFERS.map((offer) => offer.annualInterestPercent))].sort((a, b) => a - b).map((rate) => `${rate}%`).join(', ')}.`,
      `The demo calculation includes a ৳${PLATFORM_CONFIRMATION_CHARGE} confirmation charge and ৳0 installment surcharge. Beyond an offer’s standard term, it shows a 1% of principal extension charge per extra month.`,
      'Standard terms range from 6–18 months and extended maximums from 18–30 months, depending on the offer. Repayment can be monthly, harvest-aligned in up to 3 installments, or a single maturity payment.',
      'These rates and charges are prototype examples, not policies from real lenders.',
    ] },
    { icon: ClipboardList, title: bn ? 'আবেদন ও যাচাই' : 'Application & verification', lines: bn ? [
      'আবেদনকারী ও কৃষিকাজের তথ্য, ঋণের উদ্দেশ্য, পরিমাণ এবং পরিশোধের পছন্দ ফর্মে দিতে হয়।',
      'আবেদন পাঠাতে ক্রেতা বা কৃষক হিসেবে লগইন এবং ডেমো যাচাইকরণ প্রয়োজন। এই স্থানীয় ডেমো ফ্ল্যাগ KYC, পরিচয় যাচাই বা ঋণদাতার অনুমোদন নয়।',
      'প্রস্তাবের বিবরণ ও আনুমানিক পরিশোধ দেখে তারপর আবেদন জমা দেওয়া যায়। আবেদন শুধু এই প্রোটোটাইপে সংরক্ষিত হয়; কোনো ঋণদাতার কাছে পাঠানো হয় না।',
    ] : [
      'The form collects applicant and farm information, loan purpose and amount, and repayment preferences.',
      'Submitting requires Buyer or Farmer sign-in and demo verification. This local demo flag is not KYC, identity verification or lender approval.',
      'Review offer details and estimated repayment before submitting. Requests stay in this prototype and are not sent to a lender.',
    ] },
    { icon: Scale, title: bn ? 'স্বচ্ছতা ও দায়িত্বশীল ব্যবহার' : 'Transparency & responsible use', lines: bn ? [
      'আবেদনের আগে প্রস্তাবভিত্তিক সুদ, চার্জ, মেয়াদ ও সম্ভাব্য পরিশোধের হিসাব পর্যালোচনা করুন।',
      'নিজের সামর্থ্য অনুযায়ী ঋণের পরিমাণ ও সময়সূচি বাছুন; নির্বাচিত সময়সূচি অনুযায়ী সময়মতো কিস্তি পরিশোধের পরিকল্পনা করুন।',
      'এখানে দেখানো সব প্রদানকারী, তহবিল, হার, চার্জ ও যোগ্যতা উদাহরণমাত্র। বাস্তব শর্ত সরাসরি নিয়ন্ত্রিত ঋণদাতার কাছ থেকে যাচাই করুন।',
    ] : [
      'Review the offer’s interest, charges, term and estimated repayment before applying.',
      'Choose an amount and schedule that fit your capacity, and plan for timely payments under the selected schedule.',
      'Providers, funds, rates, charges and eligibility shown here are illustrative. Confirm real terms directly with a regulated lender.',
    ] },
  ];
  policies[1].lines.push(...LOAN_OFFERS.map((offer) => bn
    ? `${offer.name}: ৳${offer.minAmount.toLocaleString('bn-BD')}–৳${offer.maxAmount.toLocaleString('bn-BD')} · বার্ষিক ${offer.annualInterestPercent}% · মানক ${offer.standardMaxMonths} মাস, সর্বোচ্চ ${offer.extendedMaxMonths} মাস।`
    : `${offer.name}: ৳${offer.minAmount.toLocaleString('en-BD')}–৳${offer.maxAmount.toLocaleString('en-BD')} · ${offer.annualInterestPercent}% annual · ${offer.standardMaxMonths}-month standard term, up to ${offer.extendedMaxMonths} months.`));
  return <section aria-labelledby="loan-policy-title" className="space-y-5 py-3">
    <div className="text-center"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">{bn ? 'সহজ ও স্বচ্ছ তথ্য' : 'Clear and transparent information'}</p><h2 id="loan-policy-title" className="font-bangla mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{bn ? 'আমাদের ঋণ নীতিমালা' : 'Our loan policy'}</h2><p className="font-bangla mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-500">{bn ? 'স্বচ্ছতা, ন্যায্যতা এবং কৃষকের আর্থিক নিরাপত্তা নিশ্চিত করতে আমাদের ঋণ নীতিমালা অনুসরণ করা হয়।' : 'We aim to support transparency, fairness and farmers’ financial wellbeing.'}</p></div>
    <div className="grid gap-3 md:grid-cols-2">
      {policies.map(({ icon: Icon, title, lines }) => <details key={title} className="policy-panel group rounded-2xl border border-emerald-100/80 bg-white transition-colors hover:border-emerald-200 open:border-emerald-200">
        <summary className="flex cursor-pointer list-none items-center gap-3 p-4 sm:p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Icon size={19} /></span><span className="font-bangla flex-1 text-sm font-extrabold text-slate-800">{title}</span><ChevronDown size={17} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" /></summary>
        <div className="policy-content px-4 pb-4 sm:px-5 sm:pb-5"><ul className="space-y-2 border-t border-slate-100 pt-3">{lines.map((line) => <li key={line} className="font-bangla flex gap-2 text-xs leading-6 text-slate-600"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />{line}</li>)}</ul></div>
      </details>)}
    </div>
    <p className="font-bangla rounded-xl bg-emerald-50/70 px-4 py-3 text-center text-xs leading-5 text-emerald-900">{bn ? 'নোট: ঋণ ক্যালকুলেটরের সব আর্থিক তথ্য প্রোটোটাইপের উদাহরণ। এটি কোনো বাস্তব ঋণ-প্রস্তাব বা আনুষ্ঠানিক নীতিমালা নয়।' : 'Note: All financial figures in the calculator are prototype examples, not a real loan offer or official policy.'}</p>
  </section>;
}

function LoanWelcome({ lang }: { lang: Language }) {
  return <section className="relative isolate overflow-hidden rounded-[2rem] border border-emerald-100 bg-gradient-to-br from-white via-[#fbfefb] to-emerald-50/80 px-5 py-9 shadow-sm sm:px-9 sm:py-12 lg:px-12">
    <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 -z-10 h-64 w-64 rounded-full bg-emerald-200/30 blur-3xl" />
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-[28%] -z-10 h-48 w-48 rounded-full bg-lime-100/50 blur-3xl" />
    <div aria-hidden="true" className="absolute right-6 top-6 hidden rotate-12 text-emerald-700/10 sm:block"><Sprout size={88} strokeWidth={1} /></div>
    <div className="relative mx-auto max-w-3xl text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-emerald-800 shadow-sm"><Sprout size={14} />{lang === 'bn' ? 'কৃষকের পাশে, প্রতিটি মৌসুমে' : 'By the farmer, every season'}</span>
      <h1 className="font-bangla mt-5 text-3xl font-extrabold leading-[1.35] tracking-tight text-emerald-950 drop-shadow-[0_2px_14px_rgba(16,185,129,0.16)] sm:text-4xl lg:text-5xl">{lang === 'bn' ? 'কৃষকের স্বপ্ন পূরণে আর্থিক সহায়তা' : 'Financial support for farmers’ dreams'}</h1>
      <p className="font-bangla mx-auto mt-4 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">{lang === 'bn' ? 'কৃষকের আর্থিক সক্ষমতা বৃদ্ধি, সহজ ঋণ সুবিধা এবং কৃষিকাজের প্রতিটি পর্যায়ে নির্ভরযোগ্য সহায়তা প্রদানই আমাদের লক্ষ্য।' : 'Our aim is to strengthen farmers’ financial capacity with accessible credit and dependable support at every stage of cultivation.'}</p>
      <div aria-hidden="true" className="mx-auto mt-6 flex w-fit items-center gap-2 text-emerald-700/50"><span className="h-px w-10 bg-gradient-to-r from-transparent to-emerald-300" /><Sprout size={15} /><span className="h-px w-10 bg-gradient-to-l from-transparent to-emerald-300" /></div>
    </div>
  </section>;
}

function LoanProcess({ lang }: { lang: Language }) {
  const steps = lang === 'bn' ? [
    { icon: HandCoins, title: 'ঋণের পরিমাণ বাছুন', detail: 'আপনার প্রয়োজন অনুযায়ী পরিমাণ দিন।' },
    { icon: ClipboardList, title: 'তথ্য দিন', detail: 'ব্যক্তিগত ও চাষাবাদের তথ্য পূরণ করুন।' },
    { icon: Calculator, title: 'হিসাব দেখুন', detail: 'সম্ভাব্য ঋণ ও পরিশোধের হিসাব পর্যালোচনা করুন।' },
    { icon: Sprout, title: 'ঋণ কর্মসূচি বাছুন', detail: 'আপনার জন্য উপযোগী প্রস্তাবটি নির্বাচন করুন।' },
    { icon: FileCheck2, title: 'নীতিমালা পর্যালোচনা', detail: 'আবেদনের আগে প্রযোজ্য শর্তগুলো দেখে নিন।' },
  ] : [
    { icon: HandCoins, title: 'Choose an amount', detail: 'Enter the amount you need.' },
    { icon: ClipboardList, title: 'Share your details', detail: 'Add your personal and farming information.' },
    { icon: Calculator, title: 'Review the estimate', detail: 'See the estimated loan and repayment breakdown.' },
    { icon: Sprout, title: 'Select a program', detail: 'Choose a suitable loan offer.' },
    { icon: FileCheck2, title: 'Review the policy', detail: 'Read the applicable policy before applying.' },
  ];
  return <section className="rounded-[1.75rem] border border-slate-100 bg-white px-5 py-7 shadow-sm sm:px-7 sm:py-8">
    <div className="mx-auto max-w-2xl text-center"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">{lang === 'bn' ? 'সহজ পাঁচটি ধাপ' : 'A simple five-step process'}</p><h2 className="font-bangla mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{lang === 'bn' ? 'কীভাবে ঋণ কার্যক্রম পরিচালিত হয়' : 'How the loan process works'}</h2><p className="font-bangla mt-2 text-sm leading-6 text-slate-500">{lang === 'bn' ? 'আবেদনের আগে প্রতিটি ধাপ সহজে বুঝে নিন।' : 'Understand each step before you begin your application.'}</p></div>
    <ol className="relative mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {steps.map(({ icon: Icon, title, detail }, index) => <li key={title} className="animate-float-in relative rounded-2xl border border-emerald-50 bg-emerald-50/40 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50" style={{ animationDelay: `${index * 70}ms` }}>
        {index < steps.length - 1 && <span aria-hidden="true" className="absolute -right-3 top-9 z-10 hidden h-px w-3 bg-emerald-200 lg:block" />}
        <div className="flex items-center gap-3 lg:block"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-100"><Icon size={19} /></span><span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-800 text-[10px] font-extrabold text-white lg:absolute lg:right-3 lg:top-3">{index + 1}</span><h3 className="font-bangla text-sm font-extrabold leading-5 text-slate-900 lg:mt-3">{title}</h3></div>
        <p className="font-bangla mt-2 pl-[52px] text-xs leading-5 text-slate-500 lg:pl-0">{detail}</p>
      </li>)}
    </ol>
  </section>;
}
