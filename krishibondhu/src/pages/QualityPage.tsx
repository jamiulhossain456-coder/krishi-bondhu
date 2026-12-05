import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { BadgeCheck, Camera, ClipboardCheck, FileCheck2, Flag, Info, Search, ShieldCheck, Sprout, Upload, XCircle } from 'lucide-react';
import type { Language } from '../types';
import { hasUserRole, type SessionUser } from '../lib/auth';
import { cropTypes } from '../lib/cropDisease';
import { createBatchId, cropCategories, gradeProduce, loadBatches, moistureRanges, priceMultiplier, saveBatches, type CropCategory, type QualityBatch, type QualityGrade } from '../lib/quality';
import { Card, PrimaryButton, SectionTitle, SmallTag } from '../components/ui';
import { Modal } from '../components/ui/Modal';
import { t } from '../lib/i18n';

const gradeTone: Record<QualityGrade, 'green' | 'blue' | 'amber' | 'slate'> = { A: 'green', B: 'blue', C: 'amber', Rejected: 'slate' };
const money = (n: number) => `৳${n.toLocaleString('en-BD', { maximumFractionDigits: 2 })}`;
export default function QualityPage({ lang, currentUser, onToast, onOpenAuth }: { lang: Language; currentUser: SessionUser | null; onToast: (message: string) => void; onOpenAuth: () => void }) {
  const bn = lang === 'bn';
  const [batches, setBatches] = useState<QualityBatch[]>([]);
  const [crop, setCrop] = useState('Potato');
  const [category, setCategory] = useState<CropCategory>('Root Vegetables');
  const [weight, setWeight] = useState('100');
  const [basePrice, setBasePrice] = useState('30');
  const [defects, setDefects] = useState('1');
  const [moisture, setMoisture] = useState('80');
  const [uniformity, setUniformity] = useState<'High' | 'Medium' | 'Low'>('High');
  const [foreignMatter, setForeignMatter] = useState(false);
  const [rot, setRot] = useState(false);
  const [photoData, setPhotoData] = useState<string>();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [disputeBatch, setDisputeBatch] = useState<string>();
  const [reason, setReason] = useState('');
  useEffect(() => setBatches(loadBatches()), []);
  const numeric = { weight: Math.max(0, Number(weight) || 0), price: Math.max(0, Number(basePrice) || 0), defects: Math.max(0, Number(defects) || 0), moisture: Math.max(0, Number(moisture) || 0) };
  const grade = gradeProduce({ category, defectPct: numeric.defects, moisturePct: numeric.moisture, uniformity, foreignMatter, rot });
  const adjustedPrice = numeric.price * priceMultiplier(grade);
  const payout = numeric.weight * adjustedPrice;
  const updateBatches = (next: QualityBatch[]) => { setBatches(next); saveBatches(next); };
  const submitBatch = (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser || !hasUserRole(currentUser, 'farmer')) { onOpenAuth(); return; }
    if (!crop.trim() || numeric.weight <= 0 || numeric.price <= 0 || numeric.defects > 100 || numeric.moisture > 100) { onToast(bn ? 'ফসল, ওজন, দাম ও বৈধ শতাংশ দিন।' : 'Enter a crop, positive weight and price, and valid percentages.'); return; }
    const batch: QualityBatch = { id: createBatchId(), farmerId: currentUser.id, farmerName: currentUser.fullName, location: currentUser.location?.address || (bn ? 'অবস্থান যোগ করা হয়নি' : 'Location not provided'), crop: crop.trim(), category, weightKg: numeric.weight, basePrice: numeric.price, defectPct: numeric.defects, moisturePct: numeric.moisture, uniformity, foreignMatter, rot, grade, pricePerKg: adjustedPrice, payout, samplePct: Math.floor(Math.random() * 6) + 5, timestamp: new Date().toISOString(), photoData };
    updateBatches([batch, ...batches]);
    onToast(bn ? `ব্যাচ ${batch.id} সংরক্ষিত হয়েছে।` : `Batch ${batch.id} saved.`);
    setPhotoData(undefined);
  };
  const requestDispute = (e: FormEvent) => {
    e.preventDefault();
    const batch = batches.find((item) => item.id === disputeBatch);
    if (!hasUserRole(currentUser, 'farmer') || !currentUser || !batch || batch.farmerId !== currentUser.id) { onOpenAuth(); return; }
    if (!reason.trim()) return;
    updateBatches(batches.map(b => b.id === disputeBatch ? { ...b, disputeReason: reason.trim(), disputeStatus: 'Under Review' } : b));
    setDisputeBatch(undefined); setReason(''); onToast(bn ? 'পুনঃপরিদর্শনের অনুরোধ জমা হয়েছে।' : 'Re-inspection request submitted.');
  };
  const visibleBatches = useMemo(() => batches.filter(b => (filter === 'All' || b.grade === filter) && `${b.id} ${b.crop} ${b.farmerName} ${b.location}`.toLowerCase().includes(search.toLowerCase())), [batches, filter, search]);
  const myBatches = batches.filter(b => hasUserRole(currentUser, 'farmer') && b.farmerId === currentUser?.id);
  const qualityRatio = myBatches.length ? myBatches.filter(b => b.grade === 'A' || b.grade === 'B').length / myBatches.length : 0;
  const dateLabel = (date: string) => new Date(date).toLocaleString(bn ? 'bn-BD' : 'en-BD', { dateStyle: 'medium', timeStyle: 'short' });
  const ledgerNumber = (value: number) => value.toLocaleString(bn ? 'bn-BD' : 'en-BD', { maximumFractionDigits: 2 });
  const ledgerMoney = (value: number) => `৳${ledgerNumber(value)}`;
  const ledgerGrade = (value: QualityGrade) => value === 'Rejected' ? t(lang, 'ledgerRejected') : `${t(lang, 'ledgerGrade')} ${value}`;
  const ledgerDisputeStatus = (value: NonNullable<QualityBatch['disputeStatus']>) => value === 'Under Review' ? t(lang, 'ledgerUnderReview') : t(lang, 'ledgerResolved');
  const displayCrop = (value: string) => cropTypes.find(({ label }) => label.en.toLowerCase() === value.trim().toLowerCase() || label.bn === value.trim())?.label[lang] ?? value;
  const field = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50';
  return <div className="space-y-7">
    <div className="relative isolate overflow-hidden py-5 sm:py-7">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: 'radial-gradient(ellipse 75% 90% at 50% 0%, rgba(16,185,129,.13), transparent 100%)' }} />
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="max-w-2xl">
          <SmallTag tone="green"><ShieldCheck size={13} /> {bn ? 'স্বচ্ছ মান যাচাই' : 'Transparent quality assurance'}</SmallTag>
          <h1 className={`mt-4 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl ${bn ? 'font-bangla' : ''}`}>{bn ? 'মান যাচাই ও গ্রেডিং' : 'Quality Inspection & Grading'}</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">{bn ? 'একই নীতি, পরিষ্কার গ্রেড এবং কৃষক ও ক্রেতার জন্য যাচাইযোগ্য ব্যাচ রেকর্ড।' : 'Consistent standards, clear grades and verifiable batch records for farmers and buyers.'}</p>
        </div>
        <div className="grid w-full max-w-[320px] grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/80 px-3 py-4"><p className="text-2xl font-black text-emerald-950">5–10%</p><p className="mt-1 text-[10px] font-bold text-emerald-800">{bn ? 'নমুনা' : 'Random sample'}</p></div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/80 px-3 py-4"><p className="text-2xl font-black text-emerald-950">A/B/C</p><p className="mt-1 text-[10px] font-bold text-emerald-800">{bn ? 'গ্রেড' : 'Grades'}</p></div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/80 px-3 py-4"><p className="text-2xl font-black text-emerald-950">10–12h</p><p className="mt-1 text-[10px] font-bold text-emerald-800">{bn ? 'দাবির সময়' : 'Claim window'}</p></div>
        </div>
      </div>
    </div>
    <section><SectionTitle eyebrow={bn ? 'সবার জন্য নীতি' : 'Public reference'} title={bn ? 'মান ও গ্রেডিং নীতি' : 'Quality & Grading Policy'} subtitle={bn ? 'ব্যাচ যাচাইয়ের ধাপ, ত্রুটির সীমা এবং মূল্য সমন্বয়' : 'Inspection stages, defect thresholds and price adjustments'} />
      <div className="grid gap-3 md:grid-cols-3">{[{n:'01',title:bn?'প্রাক-পরীক্ষা':'Pre-check',desc:bn?'ফসলের পরিচয়, পরিচ্ছন্নতা, দৃশ্যমান ক্ষতি ও নমুনার প্রস্তুতি যাচাই।':'Confirm crop identity, cleanliness, visible damage and readiness for sampling.'},{n:'02',title:bn?'সংগ্রহ কেন্দ্র পরিদর্শন':'Collection center inspection',desc:bn?'প্রতিটি ব্যাচ থেকে এলোমেলোভাবে ৫–১০% নমুনা নিয়ে ত্রুটি, আর্দ্রতা ও সমতা মাপা।':'Randomly sample 5–10% of each batch and assess defects, moisture and uniformity.'},{n:'03',title:bn?'ক্রেতার যাচাই':'Buyer verification',desc:bn?'ক্রেতা পণ্য পাওয়ার পর ১০–১২ ঘণ্টার মধ্যে প্রমাণসহ দাবি তুলতে পারবেন।':'Buyer may raise an evidence-backed claim within 10–12 hours of receiving produce.'}].map(s=><Card key={s.n} className="p-5"><span className="text-xs font-black tracking-widest text-emerald-700">{s.n} / PROCESS</span><h3 className="mt-3 font-extrabold text-slate-900">{s.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{s.desc}</p></Card>)}</div>
      <Card className="mt-4 overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">{bn?'গ্রেড':'Grade'}</th><th className="px-4 py-3">{bn?'মানদণ্ড':'Criteria'}</th><th className="px-4 py-3">{bn?'মূল্য সমন্বয়':'Price adjustment'}</th></tr></thead><tbody className="divide-y divide-slate-100">{[
        {g:'A',tone:'green' as const,c:bn?'২%-এর কম ছোট দাগ; ফসলভিত্তিক আদর্শ আর্দ্রতা ও উচ্চ সমতা।':'<2% minor blemishes; crop-specific optimal moisture and high uniformity.',p:bn?'+১২% বোনাস':'+12% bonus'},
        {g:'B',tone:'blue' as const,c:bn?'২–৮% ছোট ত্রুটি; পচন বা ছত্রাক নেই।':'2–8% minor defects; zero rot or mold.',p:bn?'মূল দাম':'Base price'},
        {g:'C',tone:'amber' as const,c:bn?'৮%-এর বেশি থেকে ১৫% পর্যন্ত প্রসাধনগত ত্রুটি; গঠন অক্ষত।':'>8% to 15% cosmetic defects; structurally sound.',p:bn?'২৫% কম':'−25% bulk discount'},
        {g:'Rejected',tone:'slate' as const,c:bn?'১৫%-এর বেশি ত্রুটি, সক্রিয় পচন/পোকা বা নিরাপত্তা লঙ্ঘন।':'>15% defects, active rot/pest infestation or safety violation.',p:bn?'গ্রহণ নয়':'Not accepted'}
      ].map(r=><tr key={r.g}><td className="px-4 py-4"><SmallTag tone={r.tone}>{r.g}</SmallTag></td><td className="px-4 py-4 leading-6 text-slate-600">{r.c}</td><td className="px-4 py-4 font-extrabold text-slate-900">{r.p}</td></tr>)}</tbody></table></div></Card>
      <div className="mt-3 flex gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4 text-sm leading-6 text-amber-950"><Info size={18} className="mt-0.5 shrink-0"/><p>{bn?'দাবি ১০–১২ ঘণ্টার মধ্যে জমা দিতে হবে, সঙ্গে ছবি/ওজনের প্রমাণ। অপারেশন টিম নমুনা ও ব্যাচ রেকর্ড মিলিয়ে পুনঃপরিদর্শন করবে; নিষ্পত্তি না হওয়া পর্যন্ত অর্থপ্রদান স্থগিত থাকতে পারে।':'Claims must be filed within 10–12 hours with photo/weight evidence. Operations reviews the sample and batch ledger; payout may remain on hold until the dispute is resolved. Moisture targets vary by crop category.'}</p></div>
    </section>
    <section><SectionTitle eyebrow={bn?'কৃষকের টুল':'Farmer tool'} title={bn?'ফসলের ব্যাচ জমা দিন':'Submit a Produce Batch'} subtitle={bn?'ইনপুট বদলালে গ্রেড ও আনুমানিক মূল্য তাৎক্ষণিক হিসাব হবে।':'Grade and estimated payout update as you change the inputs.'} />
      {!hasUserRole(currentUser, 'farmer') ? <Card className="flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="font-extrabold text-slate-900">{bn?'ব্যাচ জমা দিতে কৃষক হিসেবে লগ ইন করুন':'Log in as a farmer to submit a batch'}</h3><p className="mt-1 text-sm text-slate-500">{bn?'নীতি ও ব্যাচের তালিকা সবাই দেখতে পারবেন।':'The policy and batch ledger remain public to all visitors.'}</p></div><PrimaryButton onClick={onOpenAuth}>{bn?'লগ ইন / নিবন্ধন':'Log in / Sign up'}</PrimaryButton></Card> : <form onSubmit={submitBatch} className="grid gap-4 xl:grid-cols-[1.35fr_.65fr]"><Card className="p-5 sm:p-6"><div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-bold text-slate-600">{bn?'ফসলের নাম':'Crop name'}<input className={`${field} mt-1.5`} value={crop} onChange={e=>setCrop(e.target.value)} required placeholder="Potato"/></label><label className="text-xs font-bold text-slate-600">{bn?'ফসলের শ্রেণি':'Crop category'}<select className={`${field} mt-1.5`} value={category} onChange={e=>setCategory(e.target.value as CropCategory)}>{cropCategories.map(c=><option key={c}>{c}</option>)}</select></label><label className="text-xs font-bold text-slate-600">{bn?'নিট ওজন (কেজি)':'Net weight (kg)'}<input className={`${field} mt-1.5`} type="number" min="0.01" step="0.01" value={weight} onChange={e=>setWeight(e.target.value)} required/></label><label className="text-xs font-bold text-slate-600">{bn?'বাজারের ভিত্তিমূল্য / কেজি (৳)':'Base market price / kg (৳)'}<input className={`${field} mt-1.5`} type="number" min="0.01" step="0.01" value={basePrice} onChange={e=>setBasePrice(e.target.value)} required/></label><label className="text-xs font-bold text-slate-600">{bn?'ত্রুটি (%)':'Defect percentage (%)'}<input className={`${field} mt-1.5`} type="number" min="0" max="100" step="0.1" value={defects} onChange={e=>setDefects(e.target.value)} required/></label><label className="text-xs font-bold text-slate-600">{bn?'আর্দ্রতা (%)':'Moisture (%)'}<input className={`${field} mt-1.5`} type="number" min="0" max="100" step="0.1" value={moisture} onChange={e=>setMoisture(e.target.value)} required/><span className="mt-1 block text-[10px] font-medium text-slate-400">{bn?'এই শ্রেণির আদর্শ সীমা':'Optimal range for this category'}: {moistureRanges[category].min}–{moistureRanges[category].max}%</span></label><label className="text-xs font-bold text-slate-600">{bn?'আকারের সমতা':'Size uniformity'}<select className={`${field} mt-1.5`} value={uniformity} onChange={e=>setUniformity(e.target.value as typeof uniformity)}><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option></select></label><div className="flex flex-col justify-center gap-3 rounded-xl bg-slate-50 p-3"><label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={foreignMatter} onChange={e=>setForeignMatter(e.target.checked)} className="h-4 w-4 accent-emerald-700"/>{bn?'বাহ্যিক পদার্থ আছে':'Foreign matter present'}</label><label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={rot} onChange={e=>setRot(e.target.checked)} className="h-4 w-4 accent-emerald-700"/>{bn?'পচন/ছত্রাক আছে':'Rot or mold present'}</label></div></div>
        <div className="mt-5 rounded-2xl border border-dashed border-slate-200 p-4"><label className="flex cursor-pointer items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Camera size={19}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-extrabold text-slate-800">{bn?'নমুনার ছবি (ঐচ্ছিক)':'Sample photo (optional)'}</span><span className="mt-0.5 block text-xs text-slate-500">{bn?'JPG, PNG বা WEBP':'JPG, PNG or WEBP'}</span></span><Upload size={17} className="text-slate-400"/><input type="file" accept="image/*" className="sr-only" onChange={e=>{const file=e.target.files?.[0]; if(file){const reader=new FileReader();reader.onload=()=>setPhotoData(String(reader.result));reader.readAsDataURL(file);}}}/></label>{photoData && <div className="relative mt-3 inline-block"><img src={photoData} alt="Produce sample preview" className="h-28 rounded-xl border border-slate-200 object-cover"/><button type="button" onClick={()=>setPhotoData(undefined)} className="absolute -right-2 -top-2 rounded-full bg-white p-1 text-slate-600 shadow" aria-label="Remove photo"><XCircle size={18}/></button></div>}</div>
        <p className="mt-4 text-xs leading-5 text-slate-500">{bn?'এটি স্বয়ংক্রিয় প্রাথমিক অনুমান; চূড়ান্ত গ্রেড সংগ্রহ কেন্দ্র ও ক্রেতার যাচাইয়ের ওপর নির্ভরশীল।':'This is an automated preliminary estimate; final grade depends on collection-center inspection and buyer verification.'}</p><PrimaryButton type="submit" className="mt-4 w-full sm:w-auto"><ClipboardCheck size={17}/>{bn?'ব্যাচ যাচাই ও সংরক্ষণ':'Grade & Save Batch'}</PrimaryButton></Card>
        <Card className="h-fit overflow-hidden"><div className="bg-emerald-950 p-5 text-white"><div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-widest text-emerald-200">{bn?'লাইভ অনুমান':'Live estimate'}</span><Sprout size={19}/></div><div className="mt-4 flex items-center gap-3"><span className="text-4xl font-black">{grade === 'Rejected' ? '—' : grade}</span><SmallTag tone={gradeTone[grade]}>{grade === 'Rejected' ? (bn?'প্রত্যাখ্যাত':'Rejected') : (bn?`গ্রেড ${grade}`:`Grade ${grade}`)}</SmallTag></div><p className="mt-2 text-xs leading-5 text-emerald-100/80">{grade === 'A' ? (bn?'যোগ্য হলে +১২% প্রিমিয়াম।':'Eligible for +12% premium.') : grade === 'B' ? (bn?'ভিত্তিমূল্য প্রযোজ্য।':'Base market price applies.') : grade === 'C' ? (bn?'বাল্ক বিক্রয়ে ২৫% ছাড়।':'25% bulk discount applied.') : (bn?'গুরুতর ত্রুটির কারণে গ্রহণযোগ্য নয়।':'Critical defect or safety rule triggered rejection.')}</p></div><div className="space-y-4 p-5"><div className="flex items-center justify-between text-sm"><span className="text-slate-500">{bn?'সমন্বিত দাম / কেজি':'Adjusted price / kg'}</span><strong className="text-slate-900">{money(adjustedPrice)}</strong></div><div className="flex items-center justify-between text-sm"><span className="text-slate-500">{bn?'নিট ওজন':'Net weight'}</span><strong>{numeric.weight.toLocaleString()} kg</strong></div><div className="border-t border-dashed border-slate-200 pt-4"><p className="text-xs font-bold text-slate-500">{bn?'আনুমানিক মোট প্রাপ্য':'Estimated total payout'}</p><p className="mt-1 text-3xl font-black tracking-tight text-emerald-800">{money(payout)}</p></div><div className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500"><Info size={14} className="mr-1 inline"/>{bn?'গ্রেড A-এর জন্য ত্রুটি ২%-এর কম, আদর্শ আর্দ্রতা ও High uniformity আবশ্যক।':'Grade A requires <2% defects, optimal category moisture and High uniformity. Any rot or foreign matter triggers rejection.'}</div></div></Card></form>}
    </section>
    {hasUserRole(currentUser, 'farmer') && <section><SectionTitle eyebrow={bn?'আপনার পারফরম্যান্স':'Your performance'} title={bn?'কৃষক মান স্কোরকার্ড':'Farmer Quality Scorecard'} subtitle={bn?'আপনার সংরক্ষিত গ্রেডিং রেকর্ড থেকে হিসাব করা।':'Calculated from your saved graded batches.'}/><div className="grid gap-3 sm:grid-cols-3"><Card className="p-5"><p className="text-xs font-bold text-slate-500">{bn?'মোট ব্যাচ':'Total batches'}</p><p className="mt-2 text-3xl font-black text-slate-900">{myBatches.length}</p></Card><Card className="p-5"><p className="text-xs font-bold text-slate-500">{bn?'গ্রেড A শতাংশ':'Grade A percentage'}</p><p className="mt-2 text-3xl font-black text-slate-900">{myBatches.length ? Math.round(myBatches.filter(b=>b.grade==='A').length/myBatches.length*100) : 0}%</p></Card><Card className="p-5"><p className="text-xs font-bold text-slate-500">{bn?'যাচাইকৃত মান':'Verified Quality'}</p><div className="mt-2 flex items-center gap-2">{qualityRatio >= .7 && myBatches.length > 0 ? <><BadgeCheck className="text-emerald-700" size={27}/><span className="text-lg font-black text-emerald-800">{bn?'যাচাইকৃত':'Verified'}</span></> : <span className="text-sm font-bold text-slate-500">{bn?'৭০% A/B ব্যাচ প্রয়োজন':'Requires ≥70% Grade A/B'}</span>}</div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-600" style={{width:`${Math.round(qualityRatio*100)}%`}}/></div></Card></div></section>}
    <section>
      <SectionTitle eyebrow={t(lang, 'ledgerEyebrow')} title={t(lang, 'ledgerTitle')} subtitle={t(lang, 'ledgerDescription')} />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${field} pl-9`} value={search} onChange={e => setSearch(e.target.value)} placeholder={t(lang, 'ledgerSearch')} />
        </div>
        <select className={`${field} sm:w-44`} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="All">{t(lang, 'ledgerAll')}</option>
          <option value="A">A</option><option value="B">B</option><option value="C">C</option>
          <option value="Rejected">{t(lang, 'ledgerRejected')}</option>
        </select>
      </div>
      {visibleBatches.length === 0
        ? <Card className="p-8 text-center"><FileCheck2 size={30} className="mx-auto text-emerald-700" /><h3 className="mt-3 font-extrabold text-slate-800">{t(lang, 'ledgerEmptyTitle')}</h3><p className="mt-1 text-sm text-slate-500">{t(lang, 'ledgerEmptyDescription')}</p></Card>
        : <div className="grid gap-3 lg:grid-cols-2">{visibleBatches.map(b => <Card key={b.id} className="overflow-hidden">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 p-4">
            <div className="min-w-0">
              <p className="font-mono text-xs font-extrabold text-emerald-800">{b.id}</p>
              <h3 className="mt-1 truncate text-lg font-extrabold text-slate-900">{displayCrop(b.crop)} <span className="text-sm font-semibold text-slate-400">· {ledgerNumber(b.weightKg)} {t(lang, 'ledgerKg')}</span></h3>
              <p className="mt-1 text-xs text-slate-500">{b.farmerName} · {b.location}</p>
            </div>
            <SmallTag tone={gradeTone[b.grade]}>{ledgerGrade(b.grade)}</SmallTag>
          </div>
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
            <div><p className="text-[10px] font-bold uppercase text-slate-400">{t(lang, 'ledgerDefects')}</p><p className="mt-1 font-extrabold">{ledgerNumber(b.defectPct)}%</p></div>
            <div><p className="text-[10px] font-bold uppercase text-slate-400">{t(lang, 'ledgerMoisture')}</p><p className="mt-1 font-extrabold">{ledgerNumber(b.moisturePct)}%</p></div>
            <div><p className="text-[10px] font-bold uppercase text-slate-400">{t(lang, 'ledgerPricePerKg')}</p><p className="mt-1 font-extrabold">{ledgerMoney(b.pricePerKg)}</p></div>
            <div><p className="text-[10px] font-bold uppercase text-slate-400">{t(lang, 'ledgerEstimatedPayout')}</p><p className="mt-1 font-extrabold text-emerald-800">{ledgerMoney(b.payout)}</p></div>
          </div>
          {b.photoData && <div className="px-4"><img src={b.photoData} alt={`${displayCrop(b.crop)} ${t(lang, 'ledgerSamplePhoto')}`} className="h-24 rounded-xl object-cover" /></div>}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-4 pt-2">
            <span className="text-[10px] text-slate-400">{dateLabel(b.timestamp)} · {ledgerNumber(b.samplePct)}% {t(lang, 'ledgerSample')}</span>
            {b.grade !== 'Rejected' && <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700"><FileCheck2 size={13} />{t(lang, 'ledgerDigitalCertificate')}</span>}
          </div>
          {b.disputeStatus && <div className="mx-4 mb-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-900"><strong>{ledgerDisputeStatus(b.disputeStatus)}</strong>: {b.disputeReason}</div>}
          {b.grade !== 'Rejected' && b.farmerId === currentUser?.id && !b.disputeStatus && <div className="border-t border-slate-100 px-4 py-3"><button type="button" onClick={() => setDisputeBatch(b.id)} className="inline-flex items-center gap-2 text-xs font-extrabold text-amber-800 hover:text-amber-950"><Flag size={14} />{t(lang, 'ledgerReinspect')}</button></div>}
        </Card>)}</div>}
    </section>
    <Modal open={!!disputeBatch} onClose={()=>setDisputeBatch(undefined)} ariaLabel={t(lang, 'ledgerModalTitle')} size="max-w-md" overlayClassName="bg-slate-950/40">
      {disputeBatch&&<form onSubmit={requestDispute} className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 p-5"><h3 className="text-lg font-extrabold text-slate-900">{t(lang, 'ledgerModalTitle')}</h3><button type="button" onClick={()=>setDisputeBatch(undefined)} aria-label={t(lang, 'ledgerClose')} className="rounded-full p-2 hover:bg-slate-100"><XCircle size={19}/></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5"><p className="text-sm text-slate-500">{t(lang, 'ledgerBatch')} {disputeBatch} · {t(lang, 'ledgerExplainConcern')}</p><textarea className={`${field} mt-4 min-h-28`} value={reason} onChange={e=>setReason(e.target.value)} required minLength={5} placeholder={t(lang, 'ledgerReasonPlaceholder')}/></div>
        <div className="flex shrink-0 justify-end gap-2 border-t border-slate-100 p-5"><button type="button" onClick={()=>setDisputeBatch(undefined)} className="rounded-xl px-4 py-2 text-sm font-bold text-slate-600">{t(lang, 'cancel')}</button><PrimaryButton type="submit"><Flag size={15}/>{t(lang, 'ledgerSubmitFlag')}</PrimaryButton></div>
      </form>}
    </Modal>
    <p className="text-[11px] leading-5 text-slate-400">{t(lang, 'ledgerPrototypeNote')}</p>
  </div>;
}
