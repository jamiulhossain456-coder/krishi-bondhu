import { useEffect, useRef, useState } from 'react';
import { Facebook, Linkedin, Mail, Phone, Sprout, X, Youtube } from 'lucide-react';
import type { Language } from '../types';
import type { SessionUser } from '../lib/auth';
import { Modal } from './ui/Modal';

export type FooterDestination =
  | 'home'
  | 'marketplace'
  | 'auction'
  | 'direct'
  | 'quality'
  | 'authentication'
  | 'farmer-dashboard'
  | 'buyer-dashboard';

type InfoTopic =
  | 'about'
  | 'mission'
  | 'services'
  | 'how-it-works'
  | 'contact'
  | 'terms'
  | 'privacy'
  | 'user-agreement'
  | 'buyer-policy'
  | 'farmer-policy'
  | 'grading-policy'
  | 'authentication-policy'
  | 'auction-rules'
  | 'direct-sales-policy'
  | 'shipping'
  | 'fees'
  | 'payment'
  | 'cancellation'
  | 'refund'
  | 'help'
  | 'faq'
  | 'report-problem'
  | 'contact-support';

type FooterItem = { key: InfoTopic; label: string; pending?: boolean };

const copy = {
  en: {
    brandStatement: 'Connecting Farmers, Buyers, and Better Agricultural Opportunities.',
    brandDescription: 'KrishiBondhu brings farmers and buyers together through transparent agricultural trading and accessible digital farm services.',
    company: 'Company',
    about: 'About Us',
    mission: 'Our Mission',
    services: 'Our Services',
    howItWorks: 'How KrishiBondhu Works',
    contactUs: 'Contact Us',
    navigation: 'Navigation',
    home: 'Home',
    marketplace: 'Marketplace',
    auctions: 'Live Crop Auction',
    direct: 'Direct Market Sales',
    quality: 'Quality Grading',
    authentication: 'Crop Authentication',
    farmerDashboard: 'Farmer Dashboard',
    buyerDashboard: 'Buyer Dashboard',
    connect: 'Connect With Us',
    phone: 'Official phone',
    email: 'Official email',
    notConfigured: 'Not configured',
    socialNotConfigured: 'Official social media links are not configured.',
    legal: 'Legal',
    marketplacePolicies: 'Marketplace Policies',
    ordersDelivery: 'Orders and Delivery',
    support: 'Support',
    terms: 'Terms and Conditions',
    privacy: 'Privacy Policy',
    userAgreement: 'User Agreement',
    buyerPolicy: 'Buyer Policy',
    farmerPolicy: 'Farmer Policy',
    gradingPolicy: 'Quality Grading Policy',
    authenticationPolicy: 'Crop Authentication Policy',
    auctionRules: 'Live Auction Rules',
    directSalesPolicy: 'Direct Market Sales Policy',
    shipping: 'Shipping and Delivery Policy',
    fees: 'Shipping and Handling Fees',
    payment: 'Payment Policy',
    cancellation: 'Cancellation Policy',
    refund: 'Refund and Dispute Policy',
    help: 'Help Center',
    faq: 'Frequently Asked Questions',
    reportProblem: 'Report a Problem',
    contactSupport: 'Contact Support',
    pending: 'Pending',
    pendingTitle: 'Pending implementation',
    pendingBody: 'This information has not been published in the current application. It will be available here when an official page or policy is implemented.',
    contactPending: 'Official contact details are not configured in this application. Phone, email, and social links will only be shown here once verified.',
    aboutDetails: 'KrishiBondhu is an agricultural support and marketplace experience for farmers and buyers. The current application is a prototype; some flows are simulated or stored locally in this browser.',
    missionDetails: 'Connecting Farmers, Buyers, and Better Agricultural Opportunities through accessible agricultural tools and transparent marketplace experiences.',
    servicesDetails: 'Existing sections include crop guidance, input tools, quality grading, and crop marketplace features. Some tools and values are prototype simulations.',
    howDetails: 'Explore the available sections and choose a service. Marketplace activity is stored locally in this browser; payments and backend authorization are not integrated.',
    close: 'Close',
    copyright: 'All rights reserved.',
    imageLabel: 'A mustard field in Bangladesh',
  },
  bn: {
    brandStatement: 'কৃষক, ক্রেতা ও উন্নত কৃষি-সুযোগকে একসঙ্গে যুক্ত করি।',
    brandDescription: 'স্বচ্ছ কৃষি বাণিজ্য ও সহজলভ্য ডিজিটাল সেবার মাধ্যমে কৃষক ও ক্রেতাদের সংযুক্ত করে কৃষিবন্ধু।',
    company: 'প্রতিষ্ঠান',
    about: 'আমাদের সম্পর্কে',
    mission: 'আমাদের লক্ষ্য',
    services: 'আমাদের সেবাসমূহ',
    howItWorks: 'কৃষিবন্ধু যেভাবে কাজ করে',
    contactUs: 'যোগাযোগ',
    navigation: 'নেভিগেশন',
    home: 'হোম',
    marketplace: 'কৃষিপণ্য বাজার',
    auctions: 'লাইভ ফসল নিলাম',
    direct: 'সরাসরি বাজারে বিক্রি',
    quality: 'মান যাচাই',
    authentication: 'ফসলের সত্যতা যাচাই',
    farmerDashboard: 'কৃষক ড্যাশবোর্ড',
    buyerDashboard: 'ক্রেতা ড্যাশবোর্ড',
    connect: 'যোগাযোগ রাখুন',
    phone: 'অফিশিয়াল ফোন',
    email: 'অফিশিয়াল ইমেইল',
    notConfigured: 'এখনও যোগ করা হয়নি',
    socialNotConfigured: 'অফিশিয়াল সামাজিক যোগাযোগমাধ্যমের লিংক যোগ করা হয়নি।',
    legal: 'আইনগত তথ্য',
    marketplacePolicies: 'বাজারের নীতিমালা',
    ordersDelivery: 'অর্ডার ও ডেলিভারি',
    support: 'সহায়তা',
    terms: 'শর্তাবলি',
    privacy: 'গোপনীয়তা নীতি',
    userAgreement: 'ব্যবহারকারী চুক্তি',
    buyerPolicy: 'ক্রেতা নীতি',
    farmerPolicy: 'কৃষক নীতি',
    gradingPolicy: 'মান যাচাই নীতি',
    authenticationPolicy: 'ফসলের সত্যতা যাচাই নীতি',
    auctionRules: 'লাইভ নিলামের নিয়ম',
    directSalesPolicy: 'সরাসরি বিক্রির নীতি',
    shipping: 'শিপিং ও ডেলিভারি নীতি',
    fees: 'শিপিং ও হ্যান্ডলিং ফি',
    payment: 'পেমেন্ট নীতি',
    cancellation: 'বাতিলকরণ নীতি',
    refund: 'রিফান্ড ও বিরোধ নিষ্পত্তি নীতি',
    help: 'সহায়তা কেন্দ্র',
    faq: 'সাধারণ জিজ্ঞাসা',
    reportProblem: 'সমস্যা জানান',
    contactSupport: 'সহায়তা দলের সঙ্গে যোগাযোগ',
    pending: 'অপেক্ষমাণ',
    pendingTitle: 'বাস্তবায়নাধীন',
    pendingBody: 'বর্তমান অ্যাপ্লিকেশনে এই তথ্য প্রকাশিত হয়নি। অফিসিয়াল পৃষ্ঠা বা নীতিমালা তৈরি হলে এখানে পাওয়া যাবে।',
    contactPending: 'এই অ্যাপ্লিকেশনে অফিসিয়াল যোগাযোগের তথ্য যোগ করা নেই। যাচাই করা হলে ফোন, ইমেইল ও সামাজিক যোগাযোগের লিংক এখানে দেখানো হবে।',
    aboutDetails: 'কৃষিবন্ধু কৃষক ও ক্রেতাদের জন্য কৃষি সহায়তা ও বাজারের একটি ডিজিটাল অভিজ্ঞতা। বর্তমান অ্যাপ্লিকেশনটি প্রোটোটাইপ; কিছু কার্যক্রম সিমুলেটেড বা এই ব্রাউজারে সংরক্ষিত হয়।',
    missionDetails: 'সহজলভ্য কৃষি সরঞ্জাম ও স্বচ্ছ বাজার-অভিজ্ঞতার মাধ্যমে কৃষক, ক্রেতা ও উন্নত কৃষি-সুযোগকে যুক্ত করা।',
    servicesDetails: 'বর্তমান বিভাগগুলোতে ফসলের পরামর্শ, কৃষি উপকরণ, মান যাচাই এবং ফসলের বাজার রয়েছে। কিছু সরঞ্জাম ও তথ্য প্রোটোটাইপের অংশ।',
    howDetails: 'উপলভ্য বিভাগগুলো ঘুরে দেখে প্রয়োজনীয় সেবা বেছে নিন। বাজারের কার্যকলাপ এই ব্রাউজারে স্থানীয়ভাবে সংরক্ষিত হয়; পেমেন্ট বা সার্ভার-ভিত্তিক অনুমোদন সংযুক্ত নয়।',
    close: 'বন্ধ করুন',
    copyright: 'সর্বস্বত্ব সংরক্ষিত।',
    imageLabel: 'বাংলাদেশের সরিষাক্ষেত',
  },
} as const;

type FooterCopy = { [Key in keyof typeof copy.en]: string };

function ActionList({
  items,
  onSelect,
  pendingLabel,
}: {
  items: FooterItem[];
  onSelect: (key: InfoTopic) => void;
  pendingLabel: string;
}) {
  return <ul className="mt-4 space-y-2.5">
    {items.map((item) => <li key={item.key}>
      <button
        type="button"
        onClick={() => onSelect(item.key)}
        className="inline-flex min-h-8 max-w-full items-center gap-2 text-left text-sm text-slate-600 transition-colors hover:text-[var(--footer-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-primary)] focus-visible:ring-offset-2"
      >
        <span>{item.label}</span>
        {item.pending && <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-950">{pendingLabel}</span>}
      </button>
    </li>)}
  </ul>;
}

export default function SiteFooter({
  lang,
  role,
  showIntroduction,
  onNavigate,
}: {
  lang: Language;
  role: SessionUser['role'] | null;
  showIntroduction: boolean;
  onNavigate: (destination: FooterDestination) => void;
}) {
  const c: FooterCopy = copy[lang];
  const footerRef = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);
  const [activeTopic, setActiveTopic] = useState<InfoTopic | null>(null);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setEntered(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { rootMargin: '0px 0px 100px 0px' });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const companyItems: FooterItem[] = [
    { key: 'about', label: c.about },
    { key: 'mission', label: c.mission },
    { key: 'services', label: c.services },
    { key: 'how-it-works', label: c.howItWorks },
    { key: 'contact', label: c.contactUs, pending: true },
  ];

  const navigationItems: { destination: FooterDestination; label: string }[] = role === 'buyer'
    ? [
      { destination: 'home', label: c.home },
      { destination: 'marketplace', label: c.marketplace },
      { destination: 'auction', label: c.auctions },
      { destination: 'direct', label: c.direct },
      { destination: 'buyer-dashboard', label: c.buyerDashboard },
    ]
    : role === 'farmer'
      ? [
        { destination: 'home', label: c.home },
        { destination: 'marketplace', label: c.marketplace },
        { destination: 'auction', label: c.auctions },
        { destination: 'direct', label: c.direct },
        { destination: 'quality', label: c.quality },
        { destination: 'authentication', label: c.authentication },
        { destination: 'farmer-dashboard', label: c.farmerDashboard },
      ]
      : [
        { destination: 'home', label: c.home },
        { destination: 'marketplace', label: c.marketplace },
        { destination: 'auction', label: c.auctions },
        { destination: 'direct', label: c.direct },
        { destination: 'quality', label: c.quality },
        { destination: 'authentication', label: c.authentication },
      ];

  const policyGroups: { title: string; items: FooterItem[] }[] = [
    {
      title: c.legal,
      items: [
        { key: 'terms', label: c.terms, pending: true },
        { key: 'privacy', label: c.privacy, pending: true },
        { key: 'user-agreement', label: c.userAgreement, pending: true },
      ],
    },
    {
      title: c.marketplacePolicies,
      items: [
        { key: 'buyer-policy', label: c.buyerPolicy, pending: true },
        { key: 'farmer-policy', label: c.farmerPolicy, pending: true },
        { key: 'grading-policy', label: c.gradingPolicy, pending: true },
        { key: 'authentication-policy', label: c.authenticationPolicy, pending: true },
        { key: 'auction-rules', label: c.auctionRules, pending: true },
        { key: 'direct-sales-policy', label: c.directSalesPolicy, pending: true },
      ],
    },
    {
      title: c.ordersDelivery,
      items: [
        { key: 'shipping', label: c.shipping, pending: true },
        { key: 'fees', label: c.fees, pending: true },
        { key: 'payment', label: c.payment, pending: true },
        { key: 'cancellation', label: c.cancellation, pending: true },
        { key: 'refund', label: c.refund, pending: true },
      ],
    },
    {
      title: c.support,
      items: [
        { key: 'help', label: c.help, pending: true },
        { key: 'faq', label: c.faq, pending: true },
        { key: 'report-problem', label: c.reportProblem, pending: true },
        { key: 'contact-support', label: c.contactSupport, pending: true },
      ],
    },
  ];

  const details: Partial<Record<InfoTopic, string>> = {
    about: c.aboutDetails,
    mission: c.missionDetails,
    services: c.servicesDetails,
    'how-it-works': c.howDetails,
    contact: c.contactPending,
  };
  const isPending = activeTopic !== null && activeTopic !== 'about' && activeTopic !== 'mission' && activeTopic !== 'services' && activeTopic !== 'how-it-works';
  const activeTitle = activeTopic ? ({
    about: c.about,
    mission: c.mission,
    services: c.services,
    'how-it-works': c.howItWorks,
    contact: c.contactUs,
    terms: c.terms,
    privacy: c.privacy,
    'user-agreement': c.userAgreement,
    'buyer-policy': c.buyerPolicy,
    'farmer-policy': c.farmerPolicy,
    'grading-policy': c.gradingPolicy,
    'authentication-policy': c.authenticationPolicy,
    'auction-rules': c.auctionRules,
    'direct-sales-policy': c.directSalesPolicy,
    shipping: c.shipping,
    fees: c.fees,
    payment: c.payment,
    cancellation: c.cancellation,
    refund: c.refund,
    help: c.help,
    faq: c.faq,
    'report-problem': c.reportProblem,
    'contact-support': c.contactSupport,
  } satisfies Record<InfoTopic, string>)[activeTopic] : '';

  return <>
    <footer
      ref={footerRef}
      aria-label={lang === 'bn' ? 'কৃষিবন্ধু ফুটার' : 'KrishiBondhu footer'}
      className={`site-footer overflow-hidden transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${entered ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}
    >
      <div className="bg-[var(--footer-background)]">
        <div className="mx-auto grid max-w-[1440px] gap-x-10 gap-y-10 px-5 py-12 sm:grid-cols-2 sm:px-8 sm:py-16 lg:grid-cols-[1.4fr_.8fr_1.2fr_1fr] lg:gap-x-12 lg:px-10">
          <section aria-labelledby="footer-brand-title" className="max-w-sm">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--footer-primary)] text-white">
                <Sprout size={24} aria-hidden="true" />
              </span>
              <div>
                <p id="footer-brand-title" className="text-xl font-black tracking-tight text-slate-900">KrishiBondhu</p>
                <p className="text-xs font-bold tracking-wide text-[var(--footer-primary)]">কৃষিবন্ধু</p>
              </div>
            </div>
          </section>

          <section aria-labelledby="footer-company-title">
            <h2 id="footer-company-title" className="text-sm font-extrabold text-slate-900">{c.company}</h2>
            <ActionList items={companyItems} onSelect={setActiveTopic} pendingLabel={c.pending} />
          </section>

          <nav aria-labelledby="footer-navigation-title">
            <h2 id="footer-navigation-title" className="text-sm font-extrabold text-slate-900">{c.navigation}</h2>
            <ul className="mt-4 space-y-2.5">
              {navigationItems.map((item) => <li key={item.destination}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.destination)}
                  className="inline-flex min-h-8 items-center text-left text-sm text-slate-600 transition-colors hover:text-[var(--footer-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-primary)] focus-visible:ring-offset-2"
                >
                  {item.label}
                </button>
              </li>)}
            </ul>
          </nav>

          <section aria-labelledby="footer-connect-title">
            <h2 id="footer-connect-title" className="text-sm font-extrabold text-slate-900">{c.connect}</h2>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex items-start gap-2.5 text-slate-600"><Phone size={16} className="mt-0.5 shrink-0 text-[var(--footer-primary)]" /><span><span className="block font-semibold text-slate-800">{c.phone}</span><span>{c.notConfigured}</span></span></p>
              <p className="flex items-start gap-2.5 text-slate-600"><Mail size={16} className="mt-0.5 shrink-0 text-[var(--footer-primary)]" /><span><span className="block font-semibold text-slate-800">{c.email}</span><span>{c.notConfigured}</span></span></p>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-xs text-slate-600" aria-label={c.socialNotConfigured}>
              <span className="inline-flex items-center gap-1"><Facebook size={15} aria-hidden="true" />Facebook</span>
              <span className="inline-flex items-center gap-1"><Linkedin size={15} aria-hidden="true" />LinkedIn</span>
              <span className="inline-flex items-center gap-1"><Youtube size={16} aria-hidden="true" />YouTube</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">{c.socialNotConfigured}</p>
          </section>
        </div>
      </div>

      {showIntroduction && <section aria-label={c.imageLabel} className="relative isolate min-h-[400px] overflow-hidden sm:min-h-[460px] lg:min-h-[520px]">
        <img
          src="/images/crop-card-mustard.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[center_55%]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-black/35" />
        <div className="absolute inset-0 z-10 flex items-center justify-center px-5 py-10 sm:px-8">
          <div className="mx-auto w-full max-w-5xl text-center">
            <p className="text-sm font-bold tracking-[.12em] text-[#FFB09A] drop-shadow-[0_1px_5px_rgba(0,0,0,.7)] sm:text-base">We are KrishiBondhu</p>
            <h2 className="mx-auto mt-3 max-w-4xl text-xl font-black leading-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,.75)] sm:text-3xl lg:text-5xl">
              Be a part of the agricultural uprising and help shape the future of sustainable farming
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-sm font-medium leading-6 text-white/95 drop-shadow-[0_1px_5px_rgba(0,0,0,.75)] sm:text-base lg:text-lg">
              KrishiBondhu brings farmers and buyers together through transparent agricultural trading and accessible digital farm services.
            </p>
          </div>
        </div>
      </section>}

      <div className="border-t border-[var(--footer-border)] bg-[var(--footer-background)]">
        <div className="mx-auto grid max-w-[1440px] gap-x-10 gap-y-9 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-10">
          {policyGroups.map((group) => <section key={group.title} aria-label={group.title}>
            <h2 className="text-sm font-extrabold text-slate-900">{group.title}</h2>
            <ActionList items={group.items} onSelect={setActiveTopic} pendingLabel={c.pending} />
          </section>)}
        </div>
      </div>

      <div className="bg-[var(--footer-primary)] text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-4 text-xs leading-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <p>© {new Date().getFullYear()} KrishiBondhu. {c.copyright}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <button type="button" onClick={() => setActiveTopic('privacy')} className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--footer-primary)]">{c.privacy}</button>
            <button type="button" onClick={() => setActiveTopic('terms')} className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--footer-primary)]">{c.terms}</button>
          </div>
        </div>
      </div>
    </footer>

    <Modal open={activeTopic !== null} onClose={() => setActiveTopic(null)} ariaLabelledBy="site-footer-info-title" size="max-w-xl">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-800">{isPending ? c.pendingTitle : c.company}</p>
          <h2 id="site-footer-info-title" className="mt-1 text-lg font-extrabold text-slate-900">{activeTitle}</h2>
        </div>
        <button type="button" onClick={() => setActiveTopic(null)} aria-label={c.close} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
          <X size={18} />
        </button>
      </div>
      <div className="overflow-y-auto px-5 py-5">
        <p className="text-sm leading-7 text-slate-600">
          {activeTopic ? details[activeTopic] ?? c.pendingBody : ''}
        </p>
      </div>
    </Modal>
  </>;
}
