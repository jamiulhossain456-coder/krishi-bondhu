import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ImagePlus, Leaf, Maximize2, MessageCircle, Minus, Send, Trash2, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import type { CropType } from '../../lib/cropDisease';

export type ConsultationContext = {
  cropId: CropType;
  cropName: string;
  diseaseName: string;
  intensity: string;
  imageUrl: string | null;
  imageAlt: string;
};

type Message = {
  id: string;
  author: 'consultant' | 'farmer';
  text: string;
  sentAt: string;
  imageUrl?: string;
  diagnosisSummary?: boolean;
};

type FlowStep = 'crop' | 'symptom' | 'photo' | 'details' | 'complete';

const cropChoices = ['ধান', 'আলু', 'টমেটো', 'মরিচ', 'অন্যান্য'];
const cropIds: Record<string, CropType | null> = {
  ধান: 'rice',
  আলু: 'potato',
  টমেটো: 'tomato',
  মরিচ: 'chili',
  অন্যান্য: null,
};
const symptomsByCrop: Record<CropType, string[]> = {
  rice: ['পাতায় বাদামি দাগ', 'পাতা হলুদ হয়ে যাচ্ছে', 'পাতা শুকিয়ে যাচ্ছে', 'শীষের গোড়া সাদা', 'অন্যান্য সমস্যা'],
  potato: ['পাতায় কালো দাগ', 'পাতা হলুদ হয়ে যাচ্ছে', 'গাছ শুকিয়ে যাচ্ছে', 'পচন দেখা যাচ্ছে', 'অন্যান্য সমস্যা'],
  tomato: ['পাতায় কালো দাগ', 'পাতা কুঁকড়ে যাচ্ছে', 'পাতা হলুদ হয়ে যাচ্ছে', 'ফলে দাগ বা পচন', 'অন্যান্য সমস্যা'],
  chili: ['পাতায় দাগ দেখা যাচ্ছে', 'পাতা কুঁকড়ে যাচ্ছে', 'পাতা হলুদ হয়ে যাচ্ছে', 'ফলে দাগ বা পচন', 'অন্যান্য সমস্যা'],
  wheat: ['পাতায় বাদামি দাগ', 'পাতা হলুদ হয়ে যাচ্ছে', 'গাছ শুকিয়ে যাচ্ছে', 'অন্যান্য সমস্যা'],
  mango: ['পাতায় কালো দাগ', 'পাতা শুকিয়ে যাচ্ছে', 'ফলে দাগ বা পচন', 'অন্যান্য সমস্যা'],
};
const photoChoices = ['ছবি সংযুক্ত করুন', 'লক্ষণ বিস্তারিত লিখুন', 'অন্য সমস্যা নির্বাচন করুন'];
const detailChoices = ['অন্য সমস্যা নির্বাচন করুন', 'কথোপকথন শেষ করুন'];
const demoOnlyResponse = 'আপনার বার্তাটি ডেমো চ্যাটে যুক্ত হয়েছে। নির্দিষ্ট বিষয়ে সহায়তার জন্য নিচের বিকল্পগুলো নির্বাচন করুন।';
const completionMessage = 'আপনার তথ্যের জন্য ধন্যবাদ। এটি একটি ডেমো পরামর্শ ব্যবস্থা। বাস্তব কৃষি বিশেষজ্ঞের সঙ্গে যোগাযোগ বা সরাসরি পরামর্শ এখানে সংযুক্ত নেই।';

function localTime(): string {
  return new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function createMessage(author: Message['author'], text: string, extra: Partial<Message> = {}): Message {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    author,
    text,
    sentAt: localTime(),
    ...extra,
  };
}

export default function ConsultantChatPopup({ context, onClose }: {
  context: ConsultationContext | null;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [step, setStep] = useState<FlowStep>(context ? 'photo' : 'crop');
  const [currentCrop, setCurrentCrop] = useState<CropType | null>(context?.cropId ?? null);
  const [typing, setTyping] = useState(true);
  const [initializing, setInitializing] = useState(true);
  const [minimized, setMinimized] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [draft, setDraft] = useState('');
  const [attachmentError, setAttachmentError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const responseTimerRef = useRef<number | null>(null);
  const photoUrlsRef = useRef(new Set<string>());
  const [conversationRun, setConversationRun] = useState(0);

  const initialMessages = useMemo(() => context ? [
    { text: 'আসসালামু আলাইকুম! কৃষিবন্ধুর কৃষি পরামর্শ সহায়তা ডেস্কে আপনাকে স্বাগতম।' },
    { text: 'আপনার আগের রোগ নির্ণয়ের তথ্য আমরা এই ডেমো কথোপকথনে যুক্ত করেছি।' },
    { text: '', diagnosisSummary: true },
    { text: `আপনার ${context.cropName} ফসলের ${context.diseaseName} সম্পর্কে আর কী জানতে চান?` },
  ] : [
    { text: 'আসসালামু আলাইকুম! কৃষিবন্ধুর কৃষি পরামর্শ সহায়তা ডেস্কে আপনাকে স্বাগতম।' },
    { text: 'আপনার ফসলের সমস্যাটি সম্পর্কে আমাদের একটু বিস্তারিত বলুন। আমি আপনাকে প্রাথমিক কিছু নির্দেশনা দিতে পারব।' },
    { text: 'আপনার ফসলের নাম কী?' },
  ], [context]);
  const initialReplies = context ? photoChoices : cropChoices;

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    let index = 0;

    const showNextMessage = () => {
      if (cancelled) return;
      setTyping(true);
      timer = window.setTimeout(() => {
        if (cancelled) return;
        const item = initialMessages[index];
        setMessages((current) => [...current, createMessage('consultant', item.text, { diagnosisSummary: item.diagnosisSummary })]);
        setTyping(false);
        index += 1;
        if (index < initialMessages.length) {
          timer = window.setTimeout(showNextMessage, 320);
        } else {
          setQuickReplies(initialReplies);
          setInitializing(false);
        }
      }, 360);
    };

    setInitializing(true);
    timer = window.setTimeout(showNextMessage, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [conversationRun, initialMessages, initialReplies]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, typing, quickReplies, confirmClear]);

  useEffect(() => () => {
    if (responseTimerRef.current !== null) window.clearTimeout(responseTimerRef.current);
    photoUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const appendFarmerMessage = (text: string, imageUrl?: string) => {
    setMessages((current) => [...current, createMessage('farmer', text, imageUrl ? { imageUrl } : {})]);
    setQuickReplies([]);
  };

  const scheduleConsultantReply = useCallback((text: string, replies: string[], nextStep?: FlowStep) => {
    if (responseTimerRef.current !== null) window.clearTimeout(responseTimerRef.current);
    setTyping(true);
    setQuickReplies([]);
    responseTimerRef.current = window.setTimeout(() => {
      responseTimerRef.current = null;
      setMessages((current) => [...current, createMessage('consultant', text)]);
      setTyping(false);
      setQuickReplies(replies);
      if (nextStep) setStep(nextStep);
    }, 520);
  }, []);

  const optionsForStep = (currentStep: FlowStep, crop: CropType | null): string[] => {
    if (currentStep === 'crop') return cropChoices;
    if (currentStep === 'symptom') return crop ? symptomsByCrop[crop] : ['পাতায় দাগ দেখা যাচ্ছে', 'পাতা হলুদ হয়ে যাচ্ছে', 'গাছ শুকিয়ে যাচ্ছে', 'অন্যান্য সমস্যা'];
    if (currentStep === 'photo') return photoChoices;
    if (currentStep === 'details') return detailChoices;
    return [];
  };

  const finishConversation = () => {
    setStep('complete');
    scheduleConsultantReply(completionMessage, [], 'complete');
  };

  const selectQuickReply = (choice: string) => {
    if (initializing || typing || step === 'complete') return;
    appendFarmerMessage(choice);

    if (choice === 'কথোপকথন শেষ করুন') {
      finishConversation();
      return;
    }

    if (step === 'crop') {
      const cropId = cropIds[choice];
      setCurrentCrop(cropId ?? null);
      const symptomOptions = optionsForStep('symptom', cropId ?? null);
      const response = cropId
        ? `ধন্যবাদ। আপনার ${choice} গাছে কী ধরনের সমস্যা দেখা যাচ্ছে?`
        : 'অন্যান্য ফসলের নাম লিখে জানাতে পারেন। এই ডেমোতে নির্দিষ্ট ফসলভিত্তিক পরামর্শ নেই। কী ধরনের লক্ষণ দেখছেন?';
      scheduleConsultantReply(response, symptomOptions, 'symptom');
      return;
    }

    if (step === 'symptom') {
      if (choice === 'অন্যান্য সমস্যা') {
        scheduleConsultantReply('আপনার সমস্যার লক্ষণগুলো বিস্তারিত লিখুন, অথবা আক্রান্ত পাতার একটি ছবি সংযুক্ত করতে পারেন।', photoChoices, 'photo');
      } else {
        scheduleConsultantReply('বুঝতে পেরেছি। সমস্যাটি আরও ভালোভাবে বুঝতে আক্রান্ত পাতার একটি ছবি শেয়ার করতে পারবেন?', photoChoices, 'photo');
      }
      return;
    }

    if (step === 'photo') {
      if (choice === 'ছবি সংযুক্ত করুন') {
        fileInputRef.current?.click();
      } else if (choice === 'লক্ষণ বিস্তারিত লিখুন') {
        scheduleConsultantReply('দেখা লক্ষণগুলো বার্তায় লিখুন। আপনার লেখা শুধু ডেমো কথোপকথনে থাকবে; স্বয়ংক্রিয়ভাবে বিশ্লেষণ করা হবে না।', detailChoices, 'details');
      } else {
        scheduleConsultantReply('অন্য কোন লক্ষণটি দেখা যাচ্ছে?', optionsForStep('symptom', currentCrop), 'symptom');
      }
      return;
    }

    if (step === 'details' && choice === 'অন্য সমস্যা নির্বাচন করুন') {
      scheduleConsultantReply('অন্য কোন লক্ষণটি দেখা যাচ্ছে?', optionsForStep('symptom', currentCrop), 'symptom');
    }
  };

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || initializing || typing || step === 'complete') return;
    setDraft('');
    const matchingReply = quickReplies.find((reply) => reply.trim().toLocaleLowerCase() === text.toLocaleLowerCase());
    if (matchingReply) {
      selectQuickReply(matchingReply);
      return;
    }
    appendFarmerMessage(text);
    scheduleConsultantReply(demoOnlyResponse, optionsForStep(step, currentCrop));
  };

  const handleAttachment = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAttachmentError('শুধু ছবি ফাইল সংযুক্ত করুন।');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAttachmentError('ছবির আকার ১০ MB-এর কম হতে হবে।');
      return;
    }
    setAttachmentError('');
    const imageUrl = URL.createObjectURL(file);
    photoUrlsRef.current.add(imageUrl);
    appendFarmerMessage('আমি একটি ফসলের ছবি সংযুক্ত করেছি।', imageUrl);
    scheduleConsultantReply(
      'ছবিটি শুধু এই ডেমো চ্যাটে দেখানো হচ্ছে; কোনো বাস্তব বিশেষজ্ঞ এটি পর্যালোচনা করছেন না। লক্ষণ বিস্তারিত লিখুন বা কথোপকথন শেষ করুন।',
      ['লক্ষণ বিস্তারিত লিখুন', 'অন্য সমস্যা নির্বাচন করুন', 'কথোপকথন শেষ করুন'],
      'photo',
    );
  };

  const clearConversation = () => {
    if (responseTimerRef.current !== null) window.clearTimeout(responseTimerRef.current);
    responseTimerRef.current = null;
    photoUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    photoUrlsRef.current.clear();
    setMessages([]);
    setQuickReplies([]);
    setDraft('');
    setAttachmentError('');
    setTyping(false);
    setConfirmClear(false);
    setStep(context ? 'photo' : 'crop');
    setCurrentCrop(context?.cropId ?? null);
    setConversationRun((run) => run + 1);
  };

  return createPortal(
    <section
      role="dialog"
      aria-label="কৃষি পরামর্শ সহায়তা ডেমো চ্যাট"
      className={`consultant-chat-popup ${minimized ? 'is-minimized' : ''}`}
    >
      <header className="flex items-center gap-3 bg-emerald-900 px-4 py-3 text-white">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 text-emerald-50"><Leaf size={20} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-extrabold">কৃষি পরামর্শ সহকারী</h2>
          <p className="text-[11px] text-emerald-100">কৃষি সহায়তা ডেস্ক · Demo Conversation</p>
        </div>
        <button type="button" onClick={() => { setMinimized(false); setConfirmClear(true); }} aria-label="কথোপকথন মুছুন" title="কথোপকথন মুছুন" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-emerald-50 transition hover:bg-white/10"><Trash2 size={17} /></button>
        <button type="button" onClick={() => setMinimized((value) => !value)} aria-label={minimized ? 'চ্যাট খুলুন' : 'চ্যাট ছোট করুন'} title={minimized ? 'চ্যাট খুলুন' : 'চ্যাট ছোট করুন'} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-emerald-50 transition hover:bg-white/10">{minimized ? <Maximize2 size={17} /> : <Minus size={18} />}</button>
        <button type="button" onClick={onClose} aria-label="চ্যাট বন্ধ করুন" title="চ্যাট বন্ধ করুন" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-emerald-50 transition hover:bg-white/10"><X size={18} /></button>
      </header>

      {!minimized && <>
        <div className="flex items-center gap-2 border-b border-emerald-100 bg-emerald-50 px-4 py-2 text-[10px] font-semibold text-emerald-900">
          <MessageCircle size={13} />
          <span>শুধু স্থানীয় ডেমো · কোনো বাস্তব পরামর্শদাতা সংযুক্ত নেই</span>
        </div>
        <div className="consultant-chat-history custom-scrollbar" aria-live="polite">
          {confirmClear && <div role="alertdialog" aria-label="কথোপকথন মুছবেন?" className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            <p className="font-bold">কথোপকথনের বার্তাগুলো মুছবেন?</p>
            <div className="mt-2 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmClear(false)} className="rounded-lg border border-amber-200 bg-white px-3 py-1.5 font-bold">বাতিল</button>
              <button type="button" onClick={clearConversation} className="rounded-lg bg-rose-700 px-3 py-1.5 font-bold text-white">মুছুন</button>
            </div>
          </div>}
          {messages.map((message) => {
            const isFarmer = message.author === 'farmer';
            return <div key={message.id} className={`consultant-chat-message flex ${isFarmer ? 'justify-end' : 'justify-start'}`}>
              {!isFarmer && <span className="mt-1 mr-2 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-800"><Leaf size={14} /></span>}
              <div className={`max-w-[84%] rounded-2xl px-3 py-2.5 shadow-sm ${isFarmer ? 'rounded-br-md bg-emerald-800 text-white' : 'rounded-bl-md border border-emerald-100 bg-white text-slate-800'}`}>
                {message.diagnosisSummary && context ? <div className="min-w-[220px] rounded-xl border border-emerald-100 bg-emerald-50/80 p-3 text-xs text-slate-700">
                  <p className="mb-2 flex items-center gap-1.5 font-extrabold text-emerald-900"><Leaf size={14} />আগের রোগ নির্ণয়ের সারাংশ</p>
                  <p><strong>ফসল:</strong> {context.cropName}</p>
                  <p className="mt-1"><strong>রোগ:</strong> {context.diseaseName}</p>
                  <p className="mt-1"><strong>সংক্রমণের তীব্রতা:</strong> {context.intensity}</p>
                  {context.imageUrl && <img src={context.imageUrl} alt={context.imageAlt} className="mt-2 max-h-32 w-full rounded-lg bg-white object-contain" />}
                </div> : <>
                  {message.text && <p className="whitespace-pre-wrap break-words text-xs leading-5">{message.text}</p>}
                  {message.imageUrl && <img src={message.imageUrl} alt="এই ডেমো চ্যাটে সংযুক্ত ফসলের ছবি" className="mt-2 max-h-48 w-full rounded-xl bg-white object-contain" />}
                </>}
                <p className={`mt-1.5 text-right text-[9px] ${isFarmer ? 'text-emerald-100' : 'text-slate-400'}`}>{message.sentAt}</p>
              </div>
            </div>;
          })}
          {typing && <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-800"><Leaf size={14} /></span>
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-emerald-100 bg-white px-3 py-3" aria-label="ডেমো বার্তা আসছে">
              <i className="consultant-typing-dot" /><i className="consultant-typing-dot" /><i className="consultant-typing-dot" />
            </div>
          </div>}
          {quickReplies.length > 0 && !typing && <div className="flex flex-wrap gap-2 pl-9">
            {quickReplies.map((reply) => <button key={reply} type="button" onClick={() => selectQuickReply(reply)} className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-900 transition hover:border-emerald-500 hover:bg-emerald-100">{reply}</button>)}
          </div>}
          <div ref={bottomRef} />
        </div>

        <footer className="border-t border-slate-100 bg-white p-3">
          {attachmentError && <p role="alert" className="mb-2 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-700">{attachmentError}</p>}
          {step === 'complete' ? typing
            ? <p className="rounded-xl bg-emerald-50 px-3 py-3 text-center text-xs font-semibold text-emerald-900">কথোপকথন শেষ হচ্ছে...</p>
            : <button type="button" onClick={onClose} className="w-full rounded-xl bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-900">কথোপকথন শেষ করুন</button>
            : <form onSubmit={sendMessage} className="flex items-center gap-2">
            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(event) => {
              handleAttachment(event.target.files?.[0]);
              event.currentTarget.value = '';
            }} />
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={initializing || typing} aria-label="ছবি সংযুক্ত করুন" title="ছবি সংযুক্ত করুন" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 disabled:opacity-50"><ImagePlus size={18} /></button>
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              disabled={initializing || typing}
              placeholder="আপনার বার্তা লিখুন..."
              aria-label="আপনার বার্তা লিখুন"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
            />
            <button type="submit" disabled={initializing || typing || !draft.trim()} aria-label="বার্তা পাঠান" title="বার্তা পাঠান" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-800 text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"><Send size={17} /></button>
          </form>}
        </footer>
      </>}
    </section>,
    document.body,
  );
}
