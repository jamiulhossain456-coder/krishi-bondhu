export default function PlanetArtwork({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-full bg-[radial-gradient(circle_at_34%_28%,#38bdf8_0%,#087e9d_46%,#064e70_78%,#052f46_100%)] shadow-[inset_-18px_-12px_30px_rgba(2,20,36,.48),0_0_50px_rgba(52,211,153,.22)] ${className}`}>
    <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full opacity-90" aria-hidden="true">
      <path d="M37 69 51 51 77 44 91 53 89 68 101 76 94 87 81 89 73 105 60 100 53 87 42 84Zm49 43 14 2 9 10-2 17-8 12-4 23-10 12-8-19 4-18-8-17 4-14Zm37-68 16-9 24 2 14 10 23 3 8 12-12 8-17-4-10 11-15-3-7 12-13-8-13 1-7-13 10-9Zm17 55 15-6 14 4 4 14-9 12-3 21-10 18-13-4-5-15-10-12 2-17Zm40 70 17-6 16 7-4 15-18 7-13-8Z" fill="#75c957" />
      <circle cx="120" cy="120" r="118" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="2" />
      <ellipse cx="120" cy="120" rx="50" ry="118" fill="none" stroke="rgba(255,255,255,.13)" strokeWidth="1.5" />
      <path d="M13 120h214M26 76h188M26 164h188" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="1.5" />
    </svg>
    <span className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-slate-950/35 to-transparent" />
  </div>;
}
