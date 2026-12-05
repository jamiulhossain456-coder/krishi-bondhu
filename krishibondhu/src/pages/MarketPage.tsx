import { useState } from 'react';
import { BadgeCheck, Check, PackageOpen, ShieldCheck, ShoppingBag, Wallet } from 'lucide-react';
import type { Language, MarketSubTab } from '../types';
import { hasUserRole, type SessionUser } from '../lib/auth';
import { t } from '../lib/i18n';
import { inputProducts } from '../data/mockData';
import { Card, SmallTag, Toggle } from '../components/ui';
import CropMarketplace from '../components/market/CropMarketplace';
import AgriInputMarketplace from '../components/market/AgriInputMarketplace';
import type { SaleChannel } from '../lib/cropMarketplace';

const marketCopy = {
  en: { inputs: 'Buy verified inputs', crops: 'Crop Marketplace', basket: 'Your basket', subtotal: 'Basket subtotal', voucher: 'Input voucher', voucherOn: 'Redeem voucher at checkout', localDisclaimer: 'Demo catalog · Prices and availability are illustrative.' },
  bn: { inputs: 'যাচাইকৃত উপকরণ কিনুন', crops: 'ফসলের বাজার', basket: 'আপনার ঝুড়ি', subtotal: 'ঝুড়ির মোট', voucher: 'ইনপুট ভাউচার', voucherOn: 'চেকআউটে ভাউচার ব্যবহার', localDisclaimer: 'ডেমো ক্যাটালগ · দাম ও প্রাপ্যতা উদাহরণমাত্র।' },
};

export default function MarketPage({ lang, currentUser, redeemVoucher, onRedeemChange, voucherActive, onToast, subTab, onSubTabChange, onOpenAuth, onOpenFarmerAuth, onOpenMarketplaceAuth, onOpenQuality, onCropViewChange, initialCropView, cropViewRequest }: {
  lang: Language;
  currentUser: SessionUser | null;
  redeemVoucher: boolean;
  onRedeemChange: (value: boolean) => void;
  voucherActive: boolean;
  onToast: (message: string) => void;
  subTab: MarketSubTab;
  onSubTabChange: (value: MarketSubTab) => void;
  onOpenAuth: () => void;
  onOpenFarmerAuth: (view: SaleChannel | 'tracking' | 'marketplace' | 'transactions') => void;
  onOpenMarketplaceAuth: (view: SaleChannel | 'tracking' | 'marketplace' | 'transactions') => void;
  onOpenQuality: () => void;
  onCropViewChange: (view: SaleChannel | 'tracking' | 'marketplace' | 'transactions') => void;
  initialCropView: SaleChannel | 'marketplace' | 'tracking' | 'transactions';
  cropViewRequest: number;
}) {
  const [basket, setBasket] = useState<string[]>([]);
  const c = marketCopy[lang];
  const toggleBasket = (id: string) => {
    if (!hasUserRole(currentUser, 'farmer') && !hasUserRole(currentUser, 'buyer')) {
      onOpenAuth();
      return;
    }
    setBasket((old) => old.includes(id) ? old.filter((item) => item !== id) : [...old, id]);
    const product = inputProducts.find((item) => item.id === id);
    onToast(lang === 'bn' ? `${product?.nameBn ?? 'উপকরণ'} ঝুড়ি আপডেট হয়েছে।` : `${product?.name ?? 'Input'} basket updated.`);
  };
  const subtotal = inputProducts.filter((product) => basket.includes(product.id)).reduce((sum, product) => sum + product.price, 0);

  return <div className="space-y-6 animate-float-in">
    <header className="flex flex-col gap-4 border-b border-emerald-100/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[11px] font-black uppercase tracking-[.2em] text-emerald-700">KRISHIBONDHU · MARKETPLACE</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-emerald-950 sm:text-4xl lg:text-5xl">{t(lang, 'marketPageTitle')}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">{t(lang, 'marketPageSub')}</p>
      </div>
      <SmallTag tone="green"><ShieldCheck size={12} /> {lang === 'bn' ? 'কৃষক-ক্রেতা সরাসরি' : 'Farmer-to-buyer'}</SmallTag>
    </header>

    <div className="inline-flex w-full rounded-2xl border border-slate-200 bg-slate-100 p-1 sm:w-auto">
      <button type="button" onClick={() => onSubTabChange('buy')} className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition sm:flex-none ${subTab === 'buy' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}><PackageOpen size={16} />{c.inputs}</button>
      <button type="button" onClick={() => onSubTabChange('sell')} className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition sm:flex-none ${subTab === 'sell' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}><ShoppingBag size={16} />{c.crops}</button>
    </div>

    {subTab === 'sell' ? <CropMarketplace lang={lang} user={currentUser} onOpenAuth={onOpenAuth} onOpenFarmerAuth={onOpenFarmerAuth} onOpenMarketplaceAuth={onOpenMarketplaceAuth} onOpenQuality={onOpenQuality} onViewChange={onCropViewChange} onToast={onToast} initialView={initialCropView} viewRequest={cropViewRequest} /> : <AgriInputMarketplace lang={lang} user={currentUser} onOpenAuth={onOpenAuth} />}
  </div>;
}
