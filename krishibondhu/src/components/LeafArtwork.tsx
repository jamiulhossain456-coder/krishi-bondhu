import type { DiagnosisKey } from '../types';

/** Local SVG illustrations keep the sample chooser reliable without external image dependencies. */
export default function LeafArtwork({ type, className = '' }: { type: DiagnosisKey; className?: string }) {
  const potato = type === 'potato';
  const id = potato ? 'potatoLeaf' : 'riceLeaf';
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label={potato ? 'Potato leaf with late blight lesions' : 'Rice leaf with blast lesions'} className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={potato ? '#dcefe0' : '#e6f2d8'} /><stop offset="100%" stopColor={potato ? '#a9cba8' : '#bdd5a7'} /></linearGradient>
        <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={potato ? '#3f8a55' : '#6b9d45'} /><stop offset="100%" stopColor={potato ? '#164d38' : '#285c35'} /></linearGradient>
        <filter id={`${id}-blur`}><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <rect width="320" height="200" rx="18" fill={`url(#${id}-bg)`} />
      <g opacity=".35" filter={`url(#${id}-blur)`}>
        <ellipse cx="45" cy="35" rx="45" ry="22" fill="#fff" />
        <ellipse cx="282" cy="168" rx="62" ry="28" fill="#628866" />
      </g>
      <g transform={potato ? 'translate(36 4) rotate(-10 130 100)' : 'translate(38 5) rotate(7 130 100)'}>
        <path d={potato ? 'M122 188 C112 148 88 114 43 99 C18 91 15 62 29 48 C50 31 75 46 93 63 C87 35 102 14 126 18 C149 22 160 48 155 68 C178 43 204 45 216 65 C229 88 208 109 187 118 C210 133 209 158 191 170 C171 183 144 173 122 188Z' : 'M126 192 C119 159 109 125 97 92 C83 55 57 34 47 21 C72 22 107 49 124 83 C117 45 127 20 144 10 C156 42 151 67 151 91 C169 62 194 49 221 46 C205 76 184 99 161 116 C191 111 224 124 242 146 C211 152 181 143 159 133 C151 158 143 177 126 192Z'} fill={`url(#${id}-leaf)`} stroke="#285c3a" strokeWidth="2" />
        <path d="M122 187 C117 140 103 91 68 54 M121 154 C149 139 176 112 199 77 M112 122 C90 118 61 104 42 82 M136 112 C139 77 143 52 145 24" fill="none" stroke="#b7d4a3" strokeWidth="2.5" opacity=".72" strokeLinecap="round" />
        {potato ? <g>
          <path d="M60 62 C72 55 87 62 86 75 C84 85 68 88 58 79Z" fill="#8f6046" opacity=".95" /><path d="M141 43 C154 35 169 44 165 57 C162 67 145 66 139 57Z" fill="#9b6b4c" /><path d="M173 105 C186 96 198 106 191 119 C184 130 168 121 173 105Z" fill="#6b5748" /><path d="M108 141 C119 133 131 141 126 153 C120 164 105 156 108 141Z" fill="#a66c4a" /><path d="M60 62 C69 67 73 75 70 80 M142 43 C151 48 155 54 151 60" fill="none" stroke="#e3b28a" strokeWidth="3" opacity=".7" />
        </g> : <g>
          <path d="M157 64 l13 -8 l7 14 l-13 7Z M111 91 l12 -9 l7 13 l-13 7Z M184 126 l13 -8 l5 13 l-13 7Z M133 145 l11 -7 l6 11 l-10 7Z" fill="#a8a15b" /><path d="M157 64 l12 -6 M111 91 l10 -8 M184 126 l11 -7" stroke="#594f2c" strokeWidth="2" />
        </g>}
      </g>
      <g opacity=".8">
        <circle cx="27" cy="161" r="2" fill="#fff" /><circle cx="46" cy="174" r="1.5" fill="#fff" /><circle cx="288" cy="34" r="2" fill="#fff" /><circle cx="272" cy="49" r="1.5" fill="#fff" />
      </g>
    </svg>
  );
}
