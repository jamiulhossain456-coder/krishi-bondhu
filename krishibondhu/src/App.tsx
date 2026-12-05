import { lazy, Suspense, useEffect, useState } from 'react';
import { ClipboardCheck, Home, Leaf, MoreHorizontal, ShoppingBasket, Sprout, UserRound, WalletCards, X } from 'lucide-react';
import type { Language, TabKey, DiagnosisKey, MarketSubTab } from './types';
import { t } from './lib/i18n';
import HomePage from './pages/HomePage';
import DoctorPage from './pages/DoctorPage';
import CreditPage from './pages/CreditPage';
import MarketPage from './pages/MarketPage';
import { BottomNavigation, Card, PrimaryButton, Toast } from './components/ui';
import MainNavigation, { type MainNavigationItem } from './components/MainNavigation';
import AuthPage from './pages/AuthPage';
import { getCurrentSessionUser, hasUserRole, signOut } from './lib/auth';
import type { SessionUser } from './lib/auth';
import type { SaleChannel } from './lib/cropMarketplace';
import CertificateSection from './components/profile/CertificateSection';
import QualityPage from './pages/QualityPage';
import { Modal } from './components/ui/Modal';
import type { ProductRecommendationContext } from './data/agriculturalProducts';
import BuyerExperience, { createBuyerNavigationItems, type BuyerView } from './pages/BuyerExperience';
import SiteFooter, { type FooterDestination } from './components/SiteFooter';

const AgriculturalMarketplacePage = lazy(() => import('./pages/AgriculturalMarketplacePage'));
const AppDashboardPage = lazy(() => import('./pages/AppDashboardPage'));

const navItems: { id: TabKey; icon: typeof Home; title: string; short: string }[] = [
  { id: 'home', icon: Home, title: 'Home', short: '01' },
  { id: 'doctor', icon: Leaf, title: 'Crop Doctor', short: '02' },
  { id: 'credit', icon: WalletCards, title: 'Input Credit', short: '03' },
  { id: 'quality', icon: ClipboardCheck, title: 'Quality Grading', short: '06' },
  { id: 'market', icon: Sprout, title: 'Market & Delivery', short: '04' },
  { id: 'agricultural-market', icon: ShoppingBasket, title: 'Agricultural Marketplace', short: '05' },
];

type AuthMode = 'login' | 'register';
type AccessFeature = 'doctor' | 'loan' | 'quality' | 'market' | 'marketplace' | 'farmer-marketplace';
type AuthIntent = {
  feature?: AccessFeature;
  returnTab: TabKey;
  destinationTab?: TabKey;
  buyerDestination?: BuyerView;
};
type CropPageView = SaleChannel | 'marketplace' | 'tracking' | 'transactions';
const LANGUAGE_KEY = 'krishibondhu.preferences.language.v1';
const ACTIVE_TAB_KEY = 'krishibondhu.preferences.active-tab.v1';

function getAccessMessage(feature: AccessFeature, lang: Language): string {
  const messages = {
    en: {
      doctor: 'Sign in as a Farmer to access Crop Doctor.',
      loan: 'Sign in as a Buyer or Farmer to access Crop Loan.',
      quality: 'Sign in as a Farmer to access Quality Grading.',
      market: 'Sign in as a Buyer or Farmer to access Market & Sell.',
      marketplace: "You're browsing KrishiBondhu as a guest. Sign in as a Buyer to purchase crops, participate in auctions, and access buyer features.",
      'farmer-marketplace': 'Sign in as a Farmer to access farmer marketplace features.',
    },
    bn: {
      doctor: 'ফসলের রোগ নির্ণয় ব্যবহার করতে কৃষক হিসেবে লগ ইন করুন।',
      loan: 'কৃষি ঋণ ব্যবহার করতে ক্রেতা বা কৃষক হিসেবে লগ ইন করুন।',
      quality: 'মান যাচাইকরণ ব্যবহার করতে কৃষক হিসেবে সাইন ইন করুন।',
      market: 'বাজার ও বিক্রয় ব্যবহার করতে ক্রেতা বা কৃষক হিসেবে সাইন ইন করুন।',
      marketplace: 'আপনি অতিথি হিসেবে কৃষিবন্ধু দেখছেন। ফসল কিনতে, নিলামে অংশ নিতে এবং ক্রেতার সুবিধা ব্যবহার করতে ক্রেতা হিসেবে সাইন ইন করুন।',
      'farmer-marketplace': 'কৃষক মার্কেটপ্লেস সুবিধা ব্যবহার করতে কৃষক হিসেবে সাইন ইন করুন।',
    },
  };
  return messages[lang][feature];
}

function isAuthorizedForFeature(user: SessionUser | null, feature: AccessFeature): boolean {
  if (!user) return false;
  if (feature === 'doctor' || feature === 'quality' || feature === 'farmer-marketplace') return hasUserRole(user, 'farmer');
  return hasUserRole(user, 'farmer') || hasUserRole(user, 'buyer');
}

function buyerViewForIntent(intent: AuthIntent | null): BuyerView {
  if (!intent || intent.feature === 'doctor' || intent.feature === 'quality' || intent.feature === 'farmer-marketplace') return 'home';
  if (intent.buyerDestination) return intent.buyerDestination;
  const destination = intent.destinationTab ?? intent.returnTab;
  if (destination === 'credit') return 'loan';
  if (destination === 'agricultural-market') return 'inputs';
  if (destination === 'market') return 'marketplace';
  return 'home';
}

function buyerViewForCropView(view: CropPageView): BuyerView {
  if (view === 'auction') return 'auctions';
  if (view === 'direct') return 'direct';
  if (view === 'tracking') return 'orders';
  if (view === 'transactions') return 'transactions';
  return 'marketplace';
}

function buyerViewForTab(tab: TabKey, marketSubTab: MarketSubTab, cropView: CropPageView): BuyerView {
  if (tab === 'credit') return 'loan';
  if (tab === 'agricultural-market' || (tab === 'market' && marketSubTab === 'buy')) return 'inputs';
  if (tab === 'market') return buyerViewForCropView(cropView);
  return 'home';
}

function getSavedLanguage(): Language {
  try {
    return window.localStorage.getItem(LANGUAGE_KEY) === 'en' ? 'en' : 'bn';
  } catch {
    return 'bn';
  }
}

function getSavedActiveTab(): TabKey {
  try {
    const saved = window.localStorage.getItem(ACTIVE_TAB_KEY);
    return saved === 'home' || saved === 'doctor' || saved === 'credit' || saved === 'market' || saved === 'agricultural-market' || saved === 'quality' ? saved : 'home';
  } catch {
    return 'home';
  }
}

function Topbar({ lang, onChangeLang, online, onToggleOnline, onDemo, onNavigate, onMobileNavigate, mobileActive, activeTab, currentUser, onOpenAuth, onLogout, onToast }: {
  lang: Language;
  onChangeLang: (value: Language) => void;
  online: boolean;
  onToggleOnline: () => void;
  onDemo: () => void;
  onNavigate: (tab: TabKey) => void;
  activeTab: TabKey;
  currentUser: SessionUser | null;
  onOpenAuth: (mode: AuthMode) => void;
  onMobileNavigate: (destination: 'home' | 'marketplace' | 'orders') => void;
  mobileActive: 'home' | 'marketplace' | 'orders' | null;
  onLogout: () => void;
  onToast: (message: string) => void;
}) {
  const [profileInfoOpen, setProfileInfoOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEffect(() => { setProfileInfoOpen(false); }, [currentUser?.id]);
  const isFarmer = hasUserRole(currentUser, 'farmer');
  const isBuyer = hasUserRole(currentUser, 'buyer');
  const roleLabel = isFarmer && isBuyer
    ? t(lang, 'roleFarmerBuyer')
    : isFarmer
      ? t(lang, 'roleFarmer')
      : isBuyer
        ? t(lang, 'roleBuyer')
        : t(lang, 'roleGuest');
  const navigationItems: MainNavigationItem[] = navItems.map(({ id, icon }) => ({
    id,
    label: t(lang, id),
    icon,
    active: activeTab === id,
    onSelect: () => onNavigate(id),
  }));
  return <>
  <MainNavigation
    lang={lang}
    onChangeLang={onChangeLang}
    user={currentUser}
    roleLabel={roleLabel}
    items={navigationItems}
    online={online}
    mobileMenuOpen={mobileMenuOpen}
    onMobileMenuOpenChange={setMobileMenuOpen}
    onToggleOnline={onToggleOnline}
    onHome={() => onNavigate('home')}
    onOpenAuth={() => onOpenAuth('login')}
    onOpenProfile={() => setProfileInfoOpen(true)}
    onLogout={onLogout}
    onDemo={onDemo}
  />
  <BottomNavigation items={[
    { id: 'home', label: t(lang, 'home'), icon: Home, active: !mobileMenuOpen && mobileActive === 'home', onClick: () => { setMobileMenuOpen(false); onMobileNavigate('home'); } },
    { id: 'marketplace', label: t(lang, 'mobileMarketplace'), icon: ShoppingBasket, active: !mobileMenuOpen && mobileActive === 'marketplace', onClick: () => { setMobileMenuOpen(false); onMobileNavigate('marketplace'); } },
    { id: 'orders', label: t(lang, 'mobileOrders'), icon: ClipboardCheck, active: !mobileMenuOpen && mobileActive === 'orders', onClick: () => { setMobileMenuOpen(false); onMobileNavigate('orders'); } },
    { id: 'more', label: t(lang, 'more'), icon: MoreHorizontal, active: mobileMenuOpen || mobileActive === null, onClick: () => setMobileMenuOpen((open) => !open) },
    { id: 'account', label: t(lang, 'mobileAccount'), icon: UserRound, active: !mobileMenuOpen && profileInfoOpen, onClick: () => currentUser ? setProfileInfoOpen(true) : onOpenAuth('login') },
  ]} ariaLabel={t(lang, 'mobileNavigation')} />
  <Modal open={profileInfoOpen && !!currentUser} onClose={() => setProfileInfoOpen(false)} ariaLabel={t(lang, 'profileInfo')} size="max-w-3xl" className="bg-[#f8fafc]">
      {profileInfoOpen && currentUser && <>
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 bg-[#f8fafc] p-4 sm:p-6"><div className="flex items-center gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-emerald-100 text-lg font-extrabold text-emerald-800">{currentUser.profileImage ? <img src={currentUser.profileImage} alt="" className="h-full w-full object-cover" /> : currentUser.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')}</span><div><h2 className="text-lg font-extrabold text-slate-900">{lang === 'bn' ? 'প্রোফাইল তথ্য' : 'Profile Info'}</h2><p className="mt-0.5 text-xs text-slate-500">{currentUser.fullName} · {roleLabel}</p></div></div><button type="button" onClick={() => setProfileInfoOpen(false)} aria-label={lang === 'bn' ? 'প্রোফাইল বন্ধ করুন' : 'Close profile'} title={lang === 'bn' ? 'বন্ধ করুন (Esc)' : 'Close (Esc)'} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"><X size={20} strokeWidth={2.5} /></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <div className="mb-5 grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 sm:grid-cols-2"><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{lang === 'bn' ? 'পূর্ণ নাম' : 'Full name'}</p><p className="mt-1 text-sm font-bold text-slate-800">{currentUser.fullName}</p></div><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{lang === 'bn' ? 'যোগাযোগ' : 'Contact'}</p><p className="mt-1 break-words text-sm font-bold text-slate-800">{currentUser.contact}</p></div><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{lang === 'bn' ? 'ভূমিকা' : 'Role'}</p><p className="mt-1 text-sm font-bold text-slate-800">{roleLabel}</p></div><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{lang === 'bn' ? 'নিবন্ধিত অবস্থান' : 'Registered location'}</p><p className="mt-1 text-sm font-bold text-slate-800">{currentUser.location?.address || (lang === 'bn' ? 'উল্লেখ করা হয়নি' : 'Not provided')}</p></div></div>
          <div className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-5"><CertificateSection user={currentUser} lang={lang} onToast={onToast} /></div>
        </div>
      </>}
    </Modal>
  </>;
}
function ExistingApp() {
  const [lang, setLang] = useState<Language>(getSavedLanguage);
  const [activeTab, setActiveTab] = useState<TabKey>(getSavedActiveTab);
  const [marketplaceMounted, setMarketplaceMounted] = useState(activeTab === 'agricultural-market');
  const [online, setOnline] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisKey>('potato');
  const [land, setLand] = useState(1);
  const [filename, setFilename] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [medicineLoaded, setMedicineLoaded] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState('Mancozeb 75% WP');
  const [voucherActive, setVoucherActive] = useState(false);
  const [redeemVoucher, setRedeemVoucher] = useState(false);
  const [marketSubTab, setMarketSubTab] = useState<MarketSubTab>('sell');
  const [marketViewRequest, setMarketViewRequest] = useState<{ view: CropPageView; request: number }>({ view: 'marketplace', request: 0 });
  const [toastMessage, setToastMessage] = useState('');
  const [authView, setAuthView] = useState<AuthMode | null>(null);
  const [authIntent, setAuthIntent] = useState<AuthIntent | null>(null);
  const [welcomeAuthRequest, setWelcomeAuthRequest] = useState<{ mode: AuthMode | null; sequence: number }>({ mode: null, sequence: 0 });
  const [welcomeMenuOpen, setWelcomeMenuOpen] = useState(false);
  const [buyerStartView, setBuyerStartView] = useState<BuyerView>('home');
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(() => getCurrentSessionUser());
  const [marketplaceRecommendation, setMarketplaceRecommendation] = useState<ProductRecommendationContext | null>(null);
  const usesFarmerTheme = !hasUserRole(currentUser, 'buyer') || hasUserRole(currentUser, 'farmer');

  useEffect(() => {
    try { window.localStorage.setItem(LANGUAGE_KEY, lang); } catch { /* Preferences remain session-only. */ }
  }, [lang]);
  useEffect(() => {
    try { window.localStorage.setItem(ACTIVE_TAB_KEY, activeTab); } catch { /* Preferences remain session-only. */ }
  }, [activeTab]);
  useEffect(() => {
    if (activeTab === 'agricultural-market') setMarketplaceMounted(true);
  }, [activeTab]);

  const showToast = (message: string) => setToastMessage(message);
  const handleToggleOnline = () => {
    const nextOnline = !online;
    setOnline(nextOnline);
    showToast(lang === 'bn'
      ? (nextOnline ? 'অনলাইন সিঙ্ক সিমুলেশন চালু হয়েছে।' : 'অফলাইন সিমুলেশন চালু হয়েছে। পরিবর্তন স্থানীয়ভাবে থাকবে।')
      : (nextOnline ? 'Online sync simulation enabled.' : 'Offline simulation enabled. Changes stay local.'));
  };
  useEffect(() => {
    document.body.classList.toggle('farmer-theme', usesFarmerTheme);
    return () => document.body.classList.remove('farmer-theme');
  }, [usesFarmerTheme]);
  useEffect(() => { setImageFile(null); setFilename(null); }, [currentUser?.id]);
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);
  const openAuth = (mode: AuthMode) => {
    setAuthIntent({ returnTab: activeTab, buyerDestination: buyerViewForTab(activeTab, marketSubTab, marketViewRequest.view) });
    setAuthView(mode);
  };
  const requestRestrictedAuth = (feature: AccessFeature, destinationTab?: TabKey, buyerDestination?: BuyerView) => {
    setToastMessage(getAccessMessage(feature, lang));
    setAuthIntent({
      feature,
      returnTab: activeTab,
      destinationTab,
      buyerDestination: buyerDestination ?? buyerViewForTab(activeTab, marketSubTab, marketViewRequest.view),
    });
    setAuthView('login');
  };
  const navigate = (tab: TabKey) => {
    if (tab === 'doctor' && !isAuthorizedForFeature(currentUser, 'doctor')) {
      requestRestrictedAuth('doctor', 'doctor');
      return;
    }
    setAuthView(null);
    setAuthIntent(null);
    setActiveTab(tab);
    setAudioPlaying(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const navigateMobile = (destination: 'home' | 'marketplace' | 'orders') => {
    if (destination === 'home') {
      navigate('home');
      return;
    }
    setMarketSubTab('sell');
    setMarketViewRequest((current) => ({ view: destination === 'orders' ? 'tracking' : 'marketplace', request: current.request + 1 }));
    navigate('market');
  };
  const handleLogout = () => { signOut(); setCurrentUser(null); setAuthView(null); setAuthIntent(null); setWelcomeAuthRequest((current) => ({ mode: null, sequence: current.sequence + 1 })); showToast(lang === 'bn' ? 'আপনি লগ আউট করেছেন।' : 'You have been logged out.'); };
  const handleAuthSuccess = (user: SessionUser) => {
    const intent = authIntent;
    const authorized = !intent?.feature || isAuthorizedForFeature(user, intent.feature);
    setCurrentUser(user);
    setAuthView(null);
    setAuthIntent(null);
    setWelcomeAuthRequest((current) => ({ mode: null, sequence: current.sequence + 1 }));
    setBuyerStartView(authorized && hasUserRole(user, 'buyer') && !hasUserRole(user, 'farmer') ? buyerViewForIntent(intent) : 'home');
    setActiveTab(authorized ? intent?.destinationTab ?? intent?.returnTab ?? 'home' : intent?.returnTab ?? 'home');
    setAudioPlaying(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!authorized && intent?.feature) setToastMessage(getAccessMessage(intent.feature, lang));
  };
  const handleDemo = () => {
    setDiagnosis('potato'); setLand(1); setMedicineLoaded(true); setSelectedMedicine('Mancozeb 75% WP'); setVoucherActive(false); setRedeemVoucher(true); setOnline(true); setFilename(null); setImageFile(null); setMarketSubTab('buy');
    showToast(lang === 'bn' ? 'ডেমো তথ্য পূরণ হয়েছে: আলুর লেট ব্লাইট, ১ বিঘা, ৳৫,০০০ ক্রেডিট।' : 'Demo data loaded: potato late blight, 1 bigha and ৳5,000 credit.');
  };
  const handleDiagnosisChange = (next: DiagnosisKey) => {
    setDiagnosis(next);
    setMarketplaceRecommendation(null);
  };
  const handleOrderPesticide = (recommendation: ProductRecommendationContext) => {
    setMarketplaceRecommendation(recommendation);
    setActiveTab('agricultural-market');
    setAudioPlaying(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const handleUpload = (file: File | null) => {
    setImageFile(file); setFilename(file?.name ?? null);
    if (file) showToast(lang === 'bn' ? 'ছবি শুধু এই ডিভাইসে যোগ হয়েছে।' : 'Photo added locally on this device only.');
  };
  const handleActivateVoucher = () => { setVoucherActive(true); showToast(lang === 'bn' ? 'ডিজিটাল ভাউচার #KB-VCH-892 তৈরি হয়েছে।' : 'Digital voucher #KB-VCH-892 generated.'); };
  const navigateFooter = (destination: FooterDestination) => {
    if (destination === 'home' || destination === 'farmer-dashboard') {
      navigate('home');
      return;
    }
    if (destination === 'quality') {
      navigate('quality');
      return;
    }
    const view = destination === 'auction' ? 'auction' : destination === 'direct' ? 'direct' : 'marketplace';
    setMarketViewRequest((current) => ({ view, request: current.request + 1 }));
    setMarketSubTab('sell');
    navigate('market');
  };

  const requestWelcomeAuth = (mode: AuthMode, intent: AuthIntent | null = null) => {
    setAuthIntent(intent);
    setWelcomeAuthRequest((current) => ({ mode, sequence: current.sequence + 1 }));
  };
  const returnToWelcome = () => {
    setAuthIntent(null);
    setWelcomeMenuOpen(false);
    setWelcomeAuthRequest((current) => ({ mode: null, sequence: current.sequence + 1 }));
  };
  const openWelcomeBuyerView = (view: BuyerView) => {
    const intent: AuthIntent = {
      returnTab: 'home',
      destinationTab: view === 'home' ? 'home' : view === 'loan' ? 'credit' : 'market',
      buyerDestination: view,
    };
    if (view !== 'home') intent.feature = view === 'loan' ? 'loan' : 'marketplace';
    requestWelcomeAuth('login', intent);
  };
  const navigateWelcomeFooter = (destination: FooterDestination) => {
    const destinations: Partial<Record<FooterDestination, BuyerView>> = {
      home: 'home',
      marketplace: 'marketplace',
      auction: 'auctions',
      direct: 'direct',
      'buyer-dashboard': 'home',
    };
    openWelcomeBuyerView(destinations[destination] ?? 'home');
  };

  if (!currentUser) {
    return <div className="buyer-experience unauthenticated-buyer-landing flex min-h-screen flex-col bg-[#f7f9f5]">
      <MainNavigation
        lang={lang}
        onChangeLang={setLang}
        user={null}
        roleLabel={t(lang, 'roleBuyer')}
        items={createBuyerNavigationItems(lang, null, openWelcomeBuyerView)}
        online={online}
        mobileMenuOpen={welcomeMenuOpen}
        onMobileMenuOpenChange={setWelcomeMenuOpen}
        onToggleOnline={handleToggleOnline}
        onHome={returnToWelcome}
        onOpenAuth={() => requestWelcomeAuth('login')}
        onOpenProfile={() => requestWelcomeAuth('login')}
        onLogout={returnToWelcome}
        onDemo={returnToWelcome}
      />
      <main className="w-full flex-1">
        <AuthPage
          lang={lang}
          initialMode={welcomeAuthRequest.mode ?? 'login'}
          authRequest={welcomeAuthRequest}
          onReturnToWelcome={returnToWelcome}
          onSuccess={handleAuthSuccess}
          onToast={showToast}
        />
      </main>
      <SiteFooter lang={lang} role="buyer" showIntroduction onNavigate={navigateWelcomeFooter} />
    </div>;
  }

  if (currentUser && hasUserRole(currentUser, 'buyer') && !hasUserRole(currentUser, 'farmer')) {
    return <>
      <BuyerExperience lang={lang} user={currentUser} initialView={buyerStartView} onChangeLang={setLang} onLogout={handleLogout} onToast={showToast} online={online} onToggleOnline={handleToggleOnline} />
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage('')} />}
    </>;
  }

  const mobileActive: 'home' | 'marketplace' | 'orders' | null = activeTab === 'home'
    ? 'home'
    : activeTab === 'market' && marketSubTab === 'sell' && (marketViewRequest.view === 'tracking' || marketViewRequest.view === 'transactions')
      ? 'orders'
      : activeTab === 'market' || activeTab === 'agricultural-market'
        ? 'marketplace'
        : null;

  return <div className={`min-h-screen pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-slate-800 lg:pb-0 ${hasUserRole(currentUser, 'farmer') ? 'farmer-experience' : ''}`}>
    <div className="flex min-h-screen flex-col">
      <Topbar onToast={showToast} activeTab={activeTab} lang={lang} onChangeLang={setLang} online={online} currentUser={currentUser} onOpenAuth={openAuth} onLogout={handleLogout} onToggleOnline={handleToggleOnline} onDemo={handleDemo} onNavigate={navigate} onMobileNavigate={navigateMobile} mobileActive={mobileActive} />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pb-10">
        {authView ? <AuthPage lang={lang} initialMode={authView} onSuccess={handleAuthSuccess} onCancel={() => { setAuthView(null); setAuthIntent(null); }} onToast={showToast} /> : <>
          {activeTab === 'home' && <HomePage lang={lang} onNavigate={navigate} online={online} onToast={showToast} currentUser={currentUser} />}
          {activeTab === 'doctor' && (isAuthorizedForFeature(currentUser, 'doctor')
            ? <DoctorPage lang={lang} diagnosis={diagnosis} onDiagnosis={handleDiagnosisChange} land={land} onLandChange={setLand} filename={filename} imageFile={imageFile} onFile={handleUpload} profileId={currentUser?.id ?? 'guest'} audioPlaying={audioPlaying} onAudio={() => setAudioPlaying((old) => !old)} onToast={showToast} onOrderPesticide={handleOrderPesticide} />
            : <Card className="mx-auto max-w-2xl p-6 text-center sm:p-8"><h1 className="text-xl font-extrabold text-slate-900">{lang === 'bn' ? 'ক্রপ ডক্টর ব্যবহারে সাইন ইন প্রয়োজন' : 'Crop Doctor sign-in required'}</h1><p role="alert" className="mt-2 text-sm leading-6 text-slate-600">{getAccessMessage('doctor', lang)}</p><PrimaryButton className="mt-5" onClick={() => requestRestrictedAuth('doctor', 'doctor')}>{lang === 'bn' ? 'সাইন ইন / নিবন্ধন' : 'Sign In / Register'}</PrimaryButton></Card>)}
          {activeTab === 'credit' && <CreditPage lang={lang} medicineName={selectedMedicine} medicineLoaded={medicineLoaded} onIncludeMedicine={() => { setMedicineLoaded(true); showToast(lang === 'bn' ? `${selectedMedicine} ভাউচারে যোগ হয়েছে।` : `${selectedMedicine} added to voucher.`); }} voucherActive={voucherActive} onActivate={handleActivateVoucher} onToast={showToast} currentUser={currentUser} onOpenAuth={() => requestRestrictedAuth('loan')} />}
          {activeTab === 'market' && <MarketPage lang={lang} currentUser={currentUser} redeemVoucher={redeemVoucher} onRedeemChange={setRedeemVoucher} voucherActive={voucherActive} onToast={showToast} subTab={marketSubTab} onSubTabChange={setMarketSubTab} onOpenAuth={() => requestRestrictedAuth('market')} onCropViewChange={(view) => setMarketViewRequest((current) => ({ ...current, view }))} onOpenFarmerAuth={(view) => {
            setMarketViewRequest((current) => ({ view, request: current.request + 1 }));
            setMarketSubTab('sell');
            requestRestrictedAuth('farmer-marketplace', 'market', buyerViewForCropView(view));
          }} onOpenMarketplaceAuth={(view) => {
            setMarketViewRequest((current) => ({ view, request: current.request + 1 }));
            setMarketSubTab('sell');
            requestRestrictedAuth('marketplace', 'market', buyerViewForCropView(view));
          }} onOpenQuality={() => navigate('quality')} initialCropView={marketViewRequest.view} cropViewRequest={marketViewRequest.request} />}
          {activeTab === 'quality' && <QualityPage lang={lang} currentUser={currentUser} onToast={showToast} onOpenAuth={() => requestRestrictedAuth('quality')} />}
        </>}
        {marketplaceMounted && <div className={activeTab === 'agricultural-market' && !authView ? '' : 'hidden'}>
          <Suspense fallback={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-bold text-slate-500">{lang === 'bn' ? 'কৃষি বাজার খোলা হচ্ছে…' : 'Opening marketplace…'}</div>}>
            <AgriculturalMarketplacePage lang={lang} currentUser={currentUser} recommendation={marketplaceRecommendation} onClearRecommendation={() => setMarketplaceRecommendation(null)} onOpenAuth={() => requestRestrictedAuth('marketplace')} />
          </Suspense>
        </div>}
      </main>
      {activeTab === 'home' && !authView && <SiteFooter lang={lang} role={currentUser?.role ?? null} showIntroduction onNavigate={navigateFooter} />}
    </div>
    {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage('')} />}
  </div>;
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/app') {
    return <Suspense fallback={<div style={{ minHeight: '100vh', background: '#f3f5ef' }} />}>
      <AppDashboardPage />
    </Suspense>;
  }
  return <ExistingApp />;
}
