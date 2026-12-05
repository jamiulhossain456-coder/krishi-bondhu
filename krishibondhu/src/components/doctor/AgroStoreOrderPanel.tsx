import { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, MapPin, Navigation, PackageCheck, Store, Truck, X } from 'lucide-react';
import type { Language } from '../../types';
import type { FarmLocation } from '../../lib/auth';
import type { AreaUnit, DiseaseRecord, Treatment } from '../../lib/cropDisease';
import { localize } from '../../lib/cropDisease';
import {
  BANGLADESH_SERVICE_AREAS,
  DEMO_AGRO_STORES,
  PESTICIDE_ORDER_STORAGE_KEY,
  type BangladeshDistrict,
  type BangladeshUpazila,
  type DemoAgroStore,
  type PesticideOrder,
} from '../../lib/agroStores';
import { Card, PrimaryButton, SmallTag } from '../ui';
import { Modal } from '../ui/Modal';

type Coordinates = { latitude: number; longitude: number };
type LocationSource = 'profile' | 'manual' | 'gps';

const copy = {
  en: {
    title: 'Order Required Pesticide Near You', sub: 'Nearest demo directory entries, sorted by estimated distance.',
    district: 'District', upazila: 'Upazila', gps: 'Use browser location', savedLocation: 'Use saved farm location',
    fromProfile: 'Farm profile location', fromManual: 'Manual area selection', fromGps: 'Browser GPS location',
    source: 'Source', inStock: 'In Stock · demo', address: 'Address', distance: 'Distance', estimate: 'Estimated price for required amount',
    pickup: 'Store Pickup', delivery: 'Local Home Delivery', fulfillment: 'Fulfillment option',
    maps: 'View location map', orderAmount: 'Order Required Amount', quantity: 'Required quantity',
    selectedCrop: 'Crop / disease', requiredWater: 'Estimated spray water', selectedProduct: 'Selected product',
    confirmTitle: 'Confirm demo pesticide order', confirm: 'Confirm & Save Order', cancel: 'Cancel',
    notice: 'Demo directory only: store names, stock and prices are sample data, not a live map or verified inventory. Call the store and confirm product registration, label dose, stock, price and delivery before travelling or paying.',
    mapNote: 'A location search opens separately; it does not confirm the listing or stock.',
    orderSaved: 'Order saved locally', orders: 'Recent pesticide orders', noOrders: 'No pesticide orders saved for this profile yet.',
    savedReceipt: 'Local demo order', status: 'Order request saved · contact store to confirm',
    geoUnavailable: 'Browser location is unavailable. Choose a district and upazila instead.',
    geoDenied: 'Location permission failed or was denied. Choose a district and upazila instead.',
    profileUnavailable: 'The saved farm location has no supported district or coordinates. Choose a district and upazila instead.',
    storageError: 'Could not load or save pesticide orders in this browser. Check local storage and try again.',
    required: 'Required quantity is calculated from the selected treatment and current land area.',
    profileAddress: 'Saved address', priceDisclaimer: 'Price is an estimate based on demo rate per gram or millilitre.',
  },
  bn: {
    title: 'কাছাকাছি দোকান থেকে প্রয়োজনীয় কীটনাশক অর্ডার করুন', sub: 'দূরত্ব অনুযায়ী সাজানো নিকটস্থ ডেমো ডিরেক্টরি।',
    district: 'জেলা', upazila: 'উপজেলা', gps: 'ব্রাউজারের অবস্থান নিন', savedLocation: 'সংরক্ষিত খামারের অবস্থান ব্যবহার করুন',
    fromProfile: 'খামার প্রোফাইলের অবস্থান', fromManual: 'ম্যানুয়াল এলাকা নির্বাচন', fromGps: 'ব্রাউজার GPS অবস্থান',
    source: 'তথ্যসূত্র', inStock: 'মজুত আছে · ডেমো', address: 'ঠিকানা', distance: 'দূরত্ব', estimate: 'প্রয়োজনীয় পরিমাণের আনুমানিক মূল্য',
    pickup: 'দোকান থেকে সংগ্রহ', delivery: 'স্থানীয় হোম ডেলিভারি', fulfillment: 'পণ্য নেওয়ার পদ্ধতি',
    maps: 'অবস্থান মানচিত্রে দেখুন', orderAmount: 'প্রয়োজনীয় পরিমাণ অর্ডার করুন', quantity: 'প্রয়োজনীয় পরিমাণ',
    selectedCrop: 'ফসল / রোগ', requiredWater: 'আনুমানিক স্প্রের পানি', selectedProduct: 'নির্বাচিত পণ্য',
    confirmTitle: 'ডেমো কীটনাশক অর্ডার নিশ্চিত করুন', confirm: 'নিশ্চিত করে অর্ডার সংরক্ষণ', cancel: 'বাতিল',
    notice: 'শুধু ডেমো ডিরেক্টরি: দোকানের নাম, মজুত ও মূল্য নমুনা তথ্য; লাইভ মানচিত্র বা যাচাইকৃত মজুত নয়। যাত্রা বা অর্থ প্রদানের আগে দোকানে ফোন করে পণ্যের নিবন্ধন, লেবেল মাত্রা, মজুত, মূল্য ও ডেলিভারি নিশ্চিত করুন।',
    mapNote: 'অবস্থান খোঁজার জন্য মানচিত্র আলাদা ট্যাবে খুলবে; এতে দোকানের তালিকা বা মজুত নিশ্চিত হয় না।',
    orderSaved: 'অর্ডার ডিভাইসে সংরক্ষিত হয়েছে', orders: 'সাম্প্রতিক কীটনাশক অর্ডার', noOrders: 'এই প্রোফাইলে এখনো কোনো কীটনাশক অর্ডার সংরক্ষিত নেই।',
    savedReceipt: 'স্থানীয় ডেমো অর্ডার', status: 'অর্ডার অনুরোধ সংরক্ষিত · নিশ্চিত করতে দোকানে যোগাযোগ করুন',
    geoUnavailable: 'ব্রাউজারের অবস্থান পাওয়া যাচ্ছে না। জেলা ও উপজেলা বাছুন।',
    geoDenied: 'অবস্থানের অনুমতি পাওয়া যায়নি বা ব্যর্থ হয়েছে। জেলা ও উপজেলা বাছুন।',
    profileUnavailable: 'সংরক্ষিত খামারের অবস্থানে সমর্থিত জেলা বা স্থানাঙ্ক নেই। জেলা ও উপজেলা বাছুন।',
    storageError: 'এই ব্রাউজারে কীটনাশক অর্ডার পড়া বা সংরক্ষণ করা যায়নি। লোকাল স্টোরেজ পরীক্ষা করে আবার চেষ্টা করুন।',
    required: 'নির্বাচিত ব্যবস্থাপনা ও বর্তমান জমির পরিমাণ থেকে প্রয়োজনীয় পরিমাণ হিসাব করা হয়েছে।',
    profileAddress: 'সংরক্ষিত ঠিকানা', priceDisclaimer: 'মূল্য প্রতি গ্রাম বা মিলিলিটারের ডেমো দরের ভিত্তিতে আনুমানিক।',
  },
} as const;

const areaLabel = (district: BangladeshDistrict, upazila: BangladeshUpazila, lang: Language) =>
  `${localize(upazila.name, lang)}, ${localize(district.name, lang)}`;

function getProfileArea(address: string | undefined) {
  const query = address?.toLocaleLowerCase() ?? '';
  const foundDistrict = BANGLADESH_SERVICE_AREAS.find((item) =>
    query.includes(item.name.en.toLocaleLowerCase()) || query.includes(item.name.bn),
  );
  const district = foundDistrict ?? BANGLADESH_SERVICE_AREAS[0];
  const upazila = district.upazilas.find((item) =>
    query.includes(item.name.en.toLocaleLowerCase()) || query.includes(item.name.bn),
  ) ?? district.upazilas[0];
  return { district, upazila, matched: Boolean(foundDistrict) };
}

function distanceKm(origin: Coordinates, destination: Coordinates): number {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const latitudeDiff = radians(destination.latitude - origin.latitude);
  const longitudeDiff = radians(destination.longitude - origin.longitude);
  const a = Math.sin(latitudeDiff / 2) ** 2
    + Math.cos(radians(origin.latitude)) * Math.cos(radians(destination.latitude)) * Math.sin(longitudeDiff / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getSavedOrders(key: string): { orders: PesticideOrder[]; failed: boolean } {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { orders: [], failed: false };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { orders: [], failed: true };
    const orders = parsed.filter((order): order is PesticideOrder => {
      if (!order || typeof order !== 'object') return false;
      const item = order as Partial<PesticideOrder>;
      return typeof item.id === 'string'
        && typeof item.profileId === 'string'
        && typeof item.createdAt === 'string'
        && typeof item.diseaseId === 'string'
        && typeof item.treatmentId === 'string'
        && typeof item.treatmentName === 'string'
        && typeof item.quantity === 'number' && Number.isFinite(item.quantity) && item.quantity > 0
        && (item.unit === 'g' || item.unit === 'ml')
        && typeof item.waterLitres === 'number' && Number.isFinite(item.waterLitres)
        && typeof item.landArea === 'number' && Number.isFinite(item.landArea)
        && (item.landUnit === 'decimal' || item.landUnit === 'katha' || item.landUnit === 'bigha' || item.landUnit === 'acre' || item.landUnit === 'hectare')
        && typeof item.estimatedPrice === 'number' && Number.isFinite(item.estimatedPrice)
        && (item.fulfillment === 'pickup' || item.fulfillment === 'delivery')
        && typeof item.storeId === 'string'
        && typeof item.storeName === 'string'
        && typeof item.storeAddress === 'string';
    });
    return { orders, failed: orders.length !== parsed.length };
  } catch {
    return { orders: [], failed: true };
  }
}

export default function AgroStoreOrderPanel({
  lang, profileId, profileLocation, disease, treatment, quantity, waterLitres, landArea, landUnit,
}: {
  lang: Language;
  profileId: string;
  profileLocation?: FarmLocation;
  disease: DiseaseRecord;
  treatment: Treatment;
  quantity: number;
  waterLitres: number;
  landArea: number;
  landUnit: AreaUnit;
}) {
  const text = copy[lang];
  const storageKey = `${PESTICIDE_ORDER_STORAGE_KEY}:${profileId || 'guest'}`;
  const profileArea = getProfileArea(profileLocation?.address);
  const profileCoords = Number.isFinite(profileLocation?.latitude) && Number.isFinite(profileLocation?.longitude)
    ? { latitude: profileLocation!.latitude!, longitude: profileLocation!.longitude! }
    : null;
  const hasSavedLocation = Boolean(profileCoords || profileArea.matched);
  const [districtId, setDistrictId] = useState(profileArea.district.id);
  const [upazilaId, setUpazilaId] = useState(profileArea.upazila.id);
  const [coordinates, setCoordinates] = useState<Coordinates>(profileCoords ?? profileArea.upazila);
  const [locationSource, setLocationSource] = useState<LocationSource>(hasSavedLocation ? 'profile' : 'manual');
  const [locationError, setLocationError] = useState('');
  const [ordersLoad] = useState(() => getSavedOrders(storageKey));
  const [orders, setOrders] = useState<PesticideOrder[]>(ordersLoad.orders);
  const [storageError, setStorageError] = useState(ordersLoad.failed);
  const [selectedStore, setSelectedStore] = useState<DemoAgroStore | null>(null);
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [showOrderDialog, setShowOrderDialog] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const district = BANGLADESH_SERVICE_AREAS.find((item) => item.id === districtId) ?? BANGLADESH_SERVICE_AREAS[0];
  const upazila = district.upazilas.find((item) => item.id === upazilaId) ?? district.upazilas[0];
  const nearestStores = useMemo(() => DEMO_AGRO_STORES
    .map((store) => ({ store, distance: distanceKm(coordinates, store) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5), [coordinates]);
  const unitPrice = (store: DemoAgroStore) => treatment.unit === 'g' ? store.estimatedPricePerGram : store.estimatedPricePerMl;
  const estimatePrice = (store: DemoAgroStore) => Math.round(quantity * unitPrice(store) * 100) / 100;
  const locationSourceLabel = locationSource === 'gps' ? text.fromGps : locationSource === 'profile' ? text.fromProfile : text.fromManual;
  const locationDescription = locationSource === 'gps'
    ? `${coordinates.latitude.toFixed(4)}, ${coordinates.longitude.toFixed(4)}`
    : locationSource === 'profile' && profileLocation?.address
      ? profileLocation.address
      : areaLabel(district, upazila, lang);
  const quantityText = `${quantity.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 3 })} ${treatment.unit}`;
  const waterText = `${waterLitres.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 3 })} L`;
  const dateText = (date: string) => new Date(date).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD', { dateStyle: 'medium', timeStyle: 'short' });

  const handleDistrictChange = (nextDistrictId: string) => {
    const nextDistrict = BANGLADESH_SERVICE_AREAS.find((item) => item.id === nextDistrictId);
    if (!nextDistrict) return;
    const nextUpazila = nextDistrict.upazilas[0];
    setDistrictId(nextDistrict.id);
    setUpazilaId(nextUpazila.id);
    setCoordinates(nextUpazila);
    setLocationSource('manual');
    setLocationError('');
  };

  const handleUpazilaChange = (nextUpazilaId: string) => {
    const nextUpazila = district.upazilas.find((item) => item.id === nextUpazilaId);
    if (!nextUpazila) return;
    setUpazilaId(nextUpazila.id);
    setCoordinates(nextUpazila);
    setLocationSource('manual');
    setLocationError('');
  };

  const useSavedLocation = () => {
    if (profileCoords) setCoordinates(profileCoords);
    else if (profileArea.matched) setCoordinates(profileArea.upazila);
    else {
      setLocationError(text.profileUnavailable);
      return;
    }
    setDistrictId(profileArea.district.id);
    setUpazilaId(profileArea.upazila.id);
    setLocationSource('profile');
    setLocationError('');
  };

  const useBrowserLocation = () => {
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError(text.geoUnavailable);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        setLocationSource('gps');
      },
      () => setLocationError(text.geoDenied),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  const openOrderDialog = (store: DemoAgroStore) => {
    setSelectedStore(store);
    setFulfillment(store.fulfillment[0] ?? 'pickup');
    setShowOrderDialog(true);
    setSavedNotice(false);
  };

  const confirmOrder = () => {
    if (!selectedStore || treatment.unit === 'none' || quantity <= 0) return;
    const order: PesticideOrder = {
      id: `KB-AGRO-${Date.now().toString(36).toUpperCase()}`,
      profileId,
      createdAt: new Date().toISOString(),
      diseaseId: disease.id,
      treatmentId: treatment.id,
      treatmentName: treatment.name,
      quantity,
      unit: treatment.unit,
      waterLitres,
      landArea,
      landUnit,
      estimatedPrice: estimatePrice(selectedStore),
      fulfillment,
      storeId: selectedStore.id,
      storeName: selectedStore.name,
      storeAddress: selectedStore.address,
    };
    const nextOrders = [order, ...orders].slice(0, 30);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextOrders));
      setOrders(nextOrders);
      setStorageError(false);
      setShowOrderDialog(false);
      setSavedNotice(true);
    } catch {
      setStorageError(true);
    }
  };

  const mapsHref = (store: DemoAgroStore) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name}, ${store.address}`)}`;

  return <section className="space-y-4">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-700">{lang === 'bn' ? 'সেকশন ৩ · কাছাকাছি কৃষি উপকরণ' : 'SECTION 3 · NEARBY INPUT DIRECTORY'}</p>
        <h3 className="text-lg font-extrabold text-slate-900">{text.title}</h3>
        <p className="mt-1 text-xs leading-5 text-slate-500">{text.sub}</p>
      </div>
      <SmallTag tone="amber"><Store size={12} />{lang === 'bn' ? 'ডেমো ডিরেক্টরি' : 'Demo directory'}</SmallTag>
    </div>

    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><MapPin size={17} /></span><div><p className="text-sm font-extrabold text-slate-900">{locationSourceLabel}</p><p className="mt-1 text-xs text-slate-500">{locationDescription}</p></div></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={useBrowserLocation} className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"><Navigation size={14} />{text.gps}</button>
          {profileLocation && <button type="button" onClick={useSavedLocation} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">{text.savedLocation}</button>}
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">{text.district}</span><select value={districtId} onChange={(event) => handleDistrictChange(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500">{BANGLADESH_SERVICE_AREAS.map((item) => <option key={item.id} value={item.id}>{localize(item.name, lang)}</option>)}</select></label>
        <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">{text.upazila}</span><select value={upazilaId} onChange={(event) => handleUpazilaChange(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500">{district.upazilas.map((item) => <option key={item.id} value={item.id}>{localize(item.name, lang)}</option>)}</select></label>
      </div>
      {locationError && <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">{locationError}</p>}
    </Card>

    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
      <div><p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-800">{lang === 'bn' ? 'নির্বাচিত উপকরণ' : 'Selected input'}</p><p className="mt-1 text-sm font-extrabold text-emerald-950">{treatment.name} · {quantityText}</p><p className="mt-1 text-xs text-emerald-900/75">{localize(disease.diseaseName, lang)} · {waterText} · {text.required}</p></div>
      <SmallTag tone="green"><PackageCheck size={12} />{text.orderAmount}</SmallTag>
    </div>

    {storageError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-800">{text.storageError}</p>}
    {savedNotice && <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-900"><CheckCircle2 size={15} />{text.orderSaved}</p>}

    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {nearestStores.map(({ store, distance }) => {
        const price = estimatePrice(store);
        const fulfills = (mode: 'pickup' | 'delivery') => store.fulfillment.includes(mode);
        return <Card key={store.id} className="flex flex-col p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-start gap-2"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Store size={16} /></span><div className="min-w-0"><h4 className="text-sm font-extrabold leading-5 text-slate-900">{store.name}</h4><p className="mt-1 flex items-start gap-1 text-xs leading-5 text-slate-500"><MapPin size={12} className="mt-1 shrink-0" />{store.address}</p></div></div>
            <SmallTag tone="green">{distance.toFixed(1)} km</SmallTag>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <SmallTag tone="blue">{text.source}: {localize(store.source, lang)}</SmallTag>
            <SmallTag tone="green"><CheckCircle2 size={11} />{text.inStock}</SmallTag>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <StoreValue label={text.estimate} value={`৳${price.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 2 })}`} />
            <StoreValue label={text.fulfillment} value={`${fulfills('pickup') ? text.pickup : ''}${fulfills('pickup') && fulfills('delivery') ? ' · ' : ''}${fulfills('delivery') ? text.delivery : ''}`} />
          </div>
          <p className="mt-2 text-[10px] leading-4 text-slate-400">{text.priceDisclaimer}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
            <a href={mapsHref(store)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:text-emerald-950"><ExternalLink size={13} />{text.maps}</a>
            <button type="button" onClick={() => openOrderDialog(store)} className="rounded-xl bg-emerald-800 px-3 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-900">{text.orderAmount}</button>
          </div>
          <p className="mt-2 text-[10px] leading-4 text-slate-400">{text.mapNote}</p>
        </Card>;
      })}
    </div>

    <Card className="p-4 sm:p-5">
      <h4 className="font-extrabold text-slate-900">{text.orders}</h4>
      {orders.length === 0 ? <p className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">{text.noOrders}</p> : <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {orders.map((order) => <div key={order.id} className="rounded-2xl border border-slate-100 bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-extrabold text-emerald-800">{order.id}</p><p className="mt-1 text-sm font-extrabold text-slate-900">{order.treatmentName}</p></div><SmallTag tone="green">{text.savedReceipt}</SmallTag></div>
          <p className="mt-2 text-xs text-slate-600">{order.quantity.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 3 })} {order.unit} · ৳{order.estimatedPrice.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 2 })} · {order.fulfillment === 'pickup' ? text.pickup : text.delivery}</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">{order.storeName} · {order.storeAddress}</p>
          <p className="mt-2 text-[10px] text-slate-400">{text.status} · {dateText(order.createdAt)}</p>
        </div>)}
      </div>}
    </Card>

    <Modal open={showOrderDialog && !!selectedStore} onClose={() => setShowOrderDialog(false)} ariaLabel={text.confirmTitle} size="max-w-xl">
      {showOrderDialog && selectedStore && <>
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 p-5 sm:p-6"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-emerald-700">{text.savedReceipt}</p><h3 className="mt-1 text-lg font-extrabold text-slate-900">{text.confirmTitle}</h3></div><button type="button" onClick={() => setShowOrderDialog(false)} aria-label={text.cancel} className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"><X size={17} /></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
        <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
          <OrderLine label={text.selectedProduct} value={treatment.name} />
          <OrderLine label={text.selectedCrop} value={localize(disease.diseaseName, lang)} />
          <OrderLine label={text.quantity} value={quantityText} />
          <OrderLine label={text.requiredWater} value={waterText} />
          <OrderLine label={text.address} value={selectedStore.address} />
          <OrderLine label={text.estimate} value={`৳${estimatePrice(selectedStore).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 2 })}`} />
        </div>
        <fieldset className="mt-4">
          <legend className="mb-2 text-xs font-extrabold text-slate-700">{text.fulfillment}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {selectedStore.fulfillment.map((mode) => <label key={mode} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-bold ${fulfillment === mode ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white text-slate-700'}`}>
              <input type="radio" name="pesticide-fulfillment" value={mode} checked={fulfillment === mode} onChange={() => setFulfillment(mode)} />
              {mode === 'pickup' ? text.pickup : text.delivery}{mode === 'delivery' ? <Truck size={14} /> : <Store size={14} />}
            </label>)}
          </div>
        </fieldset>
        <p className="mt-3 text-[11px] leading-5 text-amber-900">{text.notice}</p>
        </div>
        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 p-5 sm:flex-row sm:justify-end sm:p-6">
          <button type="button" onClick={() => setShowOrderDialog(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">{text.cancel}</button>
          <PrimaryButton onClick={confirmOrder}>{text.confirm}</PrimaryButton>
        </div>
      </>}
    </Modal>
  </section>;
}

function StoreValue({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-slate-50 p-2.5"><p className="text-[10px] font-bold text-slate-500">{label}</p><p className="mt-1 text-xs font-extrabold leading-5 text-slate-800">{value}</p></div>;
}

function OrderLine({ label, value }: { label: string; value: string }) {
  return <p className="flex items-start justify-between gap-4 text-xs"><span className="text-slate-500">{label}</span><strong className="text-right font-bold text-slate-800">{value}</strong></p>;
}
