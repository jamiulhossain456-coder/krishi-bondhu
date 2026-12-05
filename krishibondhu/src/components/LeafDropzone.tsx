import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ImagePlus, Leaf, Trash2, UploadCloud } from 'lucide-react';
import type { DiagnosisKey, Language } from '../types';
import { getDisease, localize } from '../lib/cropDisease';
import { t } from '../lib/i18n';

export default function LeafDropzone({ lang, file, onFile }: {
  lang: Language;
  file: File | null;
  onFile: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleFile = (candidate?: File) => {
    if (!candidate) return;
    if (!candidate.type.startsWith('image/')) {
      setFileError(lang === 'bn' ? 'শুধু ছবি ফাইল দিন।' : 'Choose an image file.');
      return;
    }
    if (candidate.size > 10 * 1024 * 1024) {
      setFileError(lang === 'bn' ? 'ছবির আকার ১০ MB-এর কম হতে হবে।' : 'Image must be smaller than 10 MB.');
      return;
    }
    setFileError('');
    onFile(candidate);
  };

  return (
    <div>
      <div
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(event) => { event.preventDefault(); setDragging(false); handleFile(event.dataTransfer.files?.[0]); }}
        className={`flex min-h-[320px] flex-col justify-center rounded-2xl border-2 border-dashed p-4 transition sm:min-h-[380px] sm:p-5 ${dragging ? 'border-emerald-500 bg-emerald-50' : 'border-emerald-200 bg-emerald-50/40'}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => {
            handleFile(event.target.files?.[0]);
            event.currentTarget.value = '';
          }}
        />
        {previewUrl ? (
          <div className="space-y-3">
            <img src={previewUrl} alt={lang === 'bn' ? 'আপলোড করা ফসলের পাতার পূর্বরূপ' : 'Preview of uploaded crop photo'} className="aspect-square max-h-[330px] w-full rounded-xl border border-emerald-100 bg-white object-contain" />
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-800">{file?.name}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-700"><CheckCircle2 size={13} />{lang === 'bn' ? 'ছবি ডিভাইসেই থাকবে' : 'Photo stays on this device'}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => inputRef.current?.click()} className="rounded-xl bg-emerald-800 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-900">{lang === 'bn' ? 'ছবি বদলান' : 'Change photo'}</button>
                <button type="button" onClick={() => { onFile(null); setFileError(''); }} aria-label={lang === 'bn' ? 'ছবি সরান' : 'Remove photo'} className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-700"><Trash2 size={15} /></button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm"><UploadCloud size={24} /></div>
            <p className="font-bold text-slate-800">{t(lang, 'uploadTitle')}</p>
            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">{lang === 'bn' ? 'JPG, PNG বা WEBP · সর্বোচ্চ ১০ MB' : 'JPG, PNG or WEBP · up to 10 MB'}</p>
            <button type="button" onClick={() => inputRef.current?.click()} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900"><ImagePlus size={16} /> {t(lang, 'browse')}</button>
            {dragging && <p className="mt-3 text-xs font-bold text-emerald-800">{lang === 'bn' ? 'এখানে ছেড়ে দিন' : 'Drop photo to upload'}</p>}
          </div>
        )}
        {fileError && <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{fileError}</p>}
      </div>
    </div>
  );
}

export function DiseaseSamplePicker({ lang, title, diseaseIds, selectedDiseaseId, onDiagnosis }: {
  lang: Language;
  title: string;
  diseaseIds: DiagnosisKey[];
  selectedDiseaseId: DiagnosisKey | null;
  onDiagnosis: (value: DiagnosisKey) => void;
}) {
  return (
    <div>
      <p className="mb-3 text-xs font-extrabold text-slate-700">{title}</p>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-4">
        {diseaseIds.map((diseaseId, index) => {
          const disease = getDisease(diseaseId);
          const selected = selectedDiseaseId === diseaseId;
          return (
            <button
              key={diseaseId}
              type="button"
              aria-pressed={selected}
              onClick={() => onDiagnosis(diseaseId)}
              className={`crop-disease-card flex min-h-[124px] flex-col rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm ${selected ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-100' : 'border-slate-200 bg-white hover:border-emerald-300'}`}
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <span className={`mb-2 grid h-8 w-8 place-items-center rounded-lg ${selected ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-50 text-emerald-700'}`}><Leaf size={16} /></span>
              <span className="line-clamp-2 text-xs font-extrabold leading-4 text-slate-800">{localize(disease.diseaseName, lang)}</span>
              <span className="mt-auto pt-1.5 text-[10px] text-slate-500">{localize(disease.diseaseName, lang === 'bn' ? 'en' : 'bn')}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
