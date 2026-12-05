export const marketPrices = [
  { id: 'potato', name: 'Potato', nameBn: 'আলু', local: 22, direct: 28, delta: 27, unit: '৳/kg', region: 'Bogura' },
  { id: 'rice', name: 'Miniket rice', nameBn: 'মিনিকেট চাল', local: 63, direct: 77, delta: 22, unit: '৳/kg', region: 'Rangpur' },
  { id: 'chilli', name: 'Green chilli', nameBn: 'কাঁচা মরিচ', local: 85, direct: 113, delta: 33, unit: '৳/kg', region: 'Jashore' },
  { id: 'tomato', name: 'Tomato', nameBn: 'টমেটো', local: 35, direct: 44, delta: 26, unit: '৳/kg', region: 'Dinajpur' },
  { id: 'maize', name: 'Maize', nameBn: 'ভুট্টা', local: 27, direct: 33, delta: 22, unit: '৳/kg', region: 'Rangpur' },
  { id: 'mustard', name: 'Mustard seed', nameBn: 'সরিষা', local: 72, direct: 86, delta: 19, unit: '৳/kg', region: 'Rajshahi' },
];

export const inputProducts = [
  { id: 'seed-potato', name: 'BARI Potato Seed', nameBn: 'বারি আলু বীজ', category: 'Certified seed', price: 850, unit: '5 kg bag', district: 'Bogura', rating: '4.9', tag: 'BADC partner' },
  { id: 'urea', name: 'Urea fertilizer', nameBn: 'ইউরিয়া সার', category: 'Fertilizer', price: 1_350, unit: '50 kg bag', district: 'Rangpur', rating: '4.8', tag: 'BCIC dealer' },
  { id: 'mancozeb', name: 'Mancozeb 75% WP', nameBn: 'ম্যানকোজেব ৭৫% WP', category: 'Crop protection', price: 650, unit: '500 g pack', district: 'Bogura', rating: '4.7', tag: 'Registered product' },
];

export const directOffers = [
  { id: 'potato-offer', crop: 'Potato', cropBn: 'আলু', price: 28, unit: '৳/kg', buyer: 'Dhaka Fresh Mart', buyerBn: 'ঢাকা ফ্রেশ মার্ট', quantity: 'Up to 2,000 kg', region: 'Bogura → Dhaka', freshness: 'Today · price hold 6 hours', delta: '+27%' },
  { id: 'chilli-offer', crop: 'Green chilli', cropBn: 'কাঁচা মরিচ', price: 113, unit: '৳/kg', buyer: 'ShobjiLink Retail', buyerBn: 'সবজিলিংক রিটেইল', quantity: 'Up to 600 kg', region: 'Bogura → Dhaka', freshness: 'Today · price hold 4 hours', delta: '+33%' },
];

export const trackerSteps = [
  { title: 'Hub verified', titleBn: 'হাব যাচাই হয়েছে', description: 'Bogura District Hub · 08:40 AM', descriptionBn: 'বগুড়া জেলা হাব · সকাল ৮:৪০', done: true },
  { title: 'Farm-gate delivery', titleBn: 'খামারে পৌঁছানোর পথে', description: 'Rider assigned · 10:15 AM', descriptionBn: 'ডেলিভারি কর্মী নির্ধারিত · সকাল ১০:১৫', done: true },
  { title: 'Quality graded', titleBn: 'মান যাচাই', description: 'Expected after weighing', descriptionBn: 'ওজনের পর মান যাচাই হবে', done: false },
  { title: '24h bKash settlement', titleBn: '২৪ ঘণ্টায় বিকাশ পেমেন্ট', description: 'Paid after buyer acceptance', descriptionBn: 'ক্রেতার গ্রহণের পর পেমেন্ট', done: false },
];
