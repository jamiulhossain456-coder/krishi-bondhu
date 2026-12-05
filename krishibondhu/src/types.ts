export type Language = 'en' | 'bn';
export type TabKey = 'home' | 'doctor' | 'credit' | 'market' | 'agricultural-market' | 'quality';
export type DiagnosisKey =
  | 'potato'
  | 'rice'
  | 'rice-brown-spot'
  | 'rice-bacterial-leaf-blight'
  | 'tomato-early-blight'
  | 'tomato-leaf-curl'
  | 'chili-anthracnose'
  | 'wheat-leaf-rust'
  | 'mango-anthracnose';
export type MarketSubTab = 'buy' | 'sell';

export interface AppActions {
  onNavigate: (tab: TabKey) => void;
  onToast: (message: string) => void;
}
