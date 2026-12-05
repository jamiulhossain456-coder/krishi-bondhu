import { Volume2 } from 'lucide-react';
import { t } from '../lib/i18n';
import type { Language } from '../types';

export default function AudioButton({ lang, playing, onClick, compact = false, label }: { lang: Language; playing: boolean; onClick: () => void; compact?: boolean; label?: string }) {
  return (
    <button onClick={onClick} type="button" className={`inline-flex items-center justify-center gap-2 rounded-full border font-semibold transition ${compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm'} ${playing ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-emerald-100 bg-white/90 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-50'}`} aria-pressed={playing}>
      {playing ? <span className="sound-wave flex h-4 items-center gap-[3px]" aria-hidden="true"><span /><span /><span /><span /><span /></span> : <Volume2 size={16} />}
      <span>{label ?? (playing ? t(lang, 'stopListen') : t(lang, 'listen'))}</span>
    </button>
  );
}
