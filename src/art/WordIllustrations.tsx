import React from 'react';

interface WordArtProps {
  id: string;
  size?: number;
  className?: string;
}

export const WordIllustration: React.FC<WordArtProps> = ({ id, size = 96, className }) => {
  const renderScene = () => {
    switch (id) {
      case 'asad':
        return (
          <>
            <circle cx="50" cy="52" r="36" fill="#D97706" />
            <circle cx="28" cy="24" r="9" fill="#F59E0B" />
            <circle cx="72" cy="24" r="9" fill="#F59E0B" />
            <circle cx="50" cy="54" r="24" fill="#FDE68A" />
            <circle cx="40" cy="48" r="3.8" fill="#1E293B" />
            <circle cx="60" cy="48" r="3.8" fill="#1E293B" />
            <polygon points="44,57 56,57 50,64" fill="#9A3412" />
            <path d="M42 68 Q50 74 58 68" stroke="#78350F" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          </>
        );
      case 'bab':
        return (
          <>
            <rect x="24" y="14" width="52" height="74" rx="8" fill="#92400E" />
            <rect x="30" y="20" width="40" height="68" rx="4" fill="#D97706" />
            <rect x="36" y="26" width="28" height="22" rx="3" fill="#B45309" />
            <rect x="36" y="54" width="28" height="24" rx="3" fill="#B45309" />
            <circle cx="63" cy="52" r="4" fill="#FDE047" />
          </>
        );
      case 'tuffah':
        return (
          <>
            <path d="M50 28 C34 22, 18 34, 22 56 C25 76, 40 86, 50 82 C60 86, 75 76, 78 56 C82 34, 66 22, 50 28 Z" fill="#EF4444" />
            <ellipse cx="36" cy="44" rx="6" ry="12" transform="rotate(-20 36 44)" fill="#FCA5A5" opacity="0.6" />
            <path d="M50 28 Q52 14 58 10" stroke="#78350F" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M52 20 Q68 12 72 24 Q60 28 52 20 Z" fill="#22C55E" />
          </>
        );
      case 'thalab':
        return (
          <>
            <polygon points="24,42 20,16 44,32" fill="#EA580C" />
            <polygon points="76,42 80,16 56,32" fill="#EA580C" />
            <ellipse cx="50" cy="58" rx="30" ry="24" fill="#F97316" />
            <path d="M22 60 Q36 54 50 74 Q32 82 22 60 Z" fill="#FFF7ED" />
            <path d="M78 60 Q64 54 50 74 Q68 82 78 60 Z" fill="#FFF7ED" />
            <circle cx="38" cy="52" r="4" fill="#1E293B" />
            <circle cx="62" cy="52" r="4" fill="#1E293B" />
            <circle cx="50" cy="70" r="4" fill="#1E293B" />
          </>
        );
      case 'jamal':
        return (
          <>
            <ellipse cx="52" cy="60" rx="26" ry="16" fill="#D97706" />
            <path d="M40 50 Q52 24 64 50 Z" fill="#B45309" />
            <path d="M26 60 Q18 36 24 26 L34 26 Q30 42 34 56 Z" fill="#D97706" />
            <circle cx="24" cy="24" r="9" fill="#F59E0B" />
            <circle cx="21" cy="22" r="2.2" fill="#1E293B" />
            <rect x="34" y="72" width="6" height="18" rx="3" fill="#B45309" />
            <rect x="46" y="72" width="6" height="18" rx="3" fill="#B45309" />
            <rect x="60" y="72" width="6" height="18" rx="3" fill="#B45309" />
            <rect x="70" y="72" width="6" height="18" rx="3" fill="#B45309" />
          </>
        );
      case 'hisan':
        return (
          <>
            <path d="M36 22 L48 12 L52 28 L66 16 L66 38 Q74 56 64 78 L34 78 Q28 52 36 22 Z" fill="#92400E" />
            <ellipse cx="48" cy="64" rx="16" ry="12" fill="#FDE68A" />
            <circle cx="42" cy="42" r="3.5" fill="#1E293B" />
            <circle cx="58" cy="42" r="3.5" fill="#1E293B" />
            <path d="M52 16 Q78 24 76 52" stroke="#451A03" strokeWidth="7" fill="none" strokeLinecap="round" />
          </>
        );
      case 'kharouf':
        return (
          <>
            <circle cx="36" cy="48" r="16" fill="#F8FAFC" />
            <circle cx="64" cy="48" r="16" fill="#F8FAFC" />
            <circle cx="50" cy="36" r="18" fill="#FFFFFF" />
            <circle cx="50" cy="60" r="18" fill="#FFFFFF" />
            <ellipse cx="50" cy="54" rx="14" ry="17" fill="#334155" />
            <ellipse cx="32" cy="48" rx="7" ry="4" transform="rotate(-20 32 48)" fill="#475569" />
            <ellipse cx="68" cy="48" rx="7" ry="4" transform="rotate(20 68 48)" fill="#475569" />
            <circle cx="44" cy="50" r="2.8" fill="#FFFFFF" />
            <circle cx="56" cy="50" r="2.8" fill="#FFFFFF" />
            <rect x="38" y="74" width="6" height="14" rx="3" fill="#334155" />
            <rect x="56" y="74" width="6" height="14" rx="3" fill="#334155" />
          </>
        );
      case 'dub':
        return (
          <>
            <circle cx="28" cy="28" r="11" fill="#78350F" />
            <circle cx="72" cy="28" r="11" fill="#78350F" />
            <circle cx="28" cy="28" r="5.5" fill="#FDE68A" />
            <circle cx="72" cy="28" r="5.5" fill="#FDE68A" />
            <circle cx="50" cy="54" r="31" fill="#92400E" />
            <ellipse cx="50" cy="62" rx="14" ry="11" fill="#FDE68A" />
            <circle cx="38" cy="46" r="4" fill="#1E293B" />
            <circle cx="62" cy="46" r="4" fill="#1E293B" />
            <ellipse cx="50" cy="57" rx="5" ry="3.5" fill="#1E293B" />
          </>
        );
      case 'dhiib':
        return (
          <>
            <polygon points="26,42 24,14 44,32" fill="#475569" />
            <polygon points="74,42 76,14 56,32" fill="#475569" />
            <ellipse cx="50" cy="56" rx="28" ry="24" fill="#64748B" />
            <ellipse cx="50" cy="65" rx="16" ry="13" fill="#E2E8F0" />
            <circle cx="39" cy="48" r="4" fill="#FDE047" />
            <circle cx="61" cy="48" r="4" fill="#FDE047" />
            <circle cx="39" cy="48" r="2" fill="#0F172A" />
            <circle cx="61" cy="48" r="2" fill="#0F172A" />
            <polygon points="45,63 55,63 50,70" fill="#0F172A" />
          </>
        );
      case 'rumman':
        return (
          <>
            <path d="M40 20 L45 12 L50 20 L55 12 L60 20 Z" fill="#DC2626" />
            <circle cx="50" cy="54" r="30" fill="#E11D48" />
            <circle cx="40" cy="44" r="7" fill="#FB7185" opacity="0.5" />
            <circle cx="58" cy="60" r="4" fill="#9F1239" />
            <circle cx="44" cy="64" r="3.5" fill="#9F1239" />
          </>
        );
      case 'zarafa':
        return (
          <>
            <rect x="44" y="34" width="14" height="52" rx="6" fill="#FBBF24" />
            <ellipse cx="51" cy="28" rx="16" ry="12" fill="#FBBF24" />
            <circle cx="43" cy="14" r="3.5" fill="#92400E" />
            <circle cx="59" cy="14" r="3.5" fill="#92400E" />
            <line x1="43" y1="14" x2="46" y2="20" stroke="#92400E" strokeWidth="3" />
            <line x1="59" y1="14" x2="56" y2="20" stroke="#92400E" strokeWidth="3" />
            <circle cx="48" cy="48" r="4" fill="#B45309" />
            <circle cx="53" cy="64" r="4.5" fill="#B45309" />
            <circle cx="46" cy="26" r="2.5" fill="#1E293B" />
            <circle cx="56" cy="26" r="2.5" fill="#1E293B" />
          </>
        );
      case 'samaka':
        return (
          <>
            <polygon points="72,50 92,32 92,68" fill="#F97316" />
            <ellipse cx="45" cy="50" rx="30" ry="20" fill="#0EA5E9" />
            <path d="M40 30 Q50 18 58 31 Z" fill="#38BDF8" />
            <circle cx="28" cy="46" r="4.5" fill="#FFFFFF" />
            <circle cx="27" cy="46" r="2.2" fill="#0F172A" />
            <path d="M44 40 Q50 50 44 60" stroke="#BAE6FD" strokeWidth="3" fill="none" />
            <path d="M56 38 Q62 50 56 62" stroke="#BAE6FD" strokeWidth="3" fill="none" />
          </>
        );
      case 'shams':
        return (
          <>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="50"
                y1="50"
                x2={50 + 42 * Math.cos((deg * Math.PI) / 180)}
                y2={50 + 42 * Math.sin((deg * Math.PI) / 180)}
                stroke="#F59E0B"
                strokeWidth="6"
                strokeLinecap="round"
              />
            ))}
            <circle cx="50" cy="50" r="24" fill="#FDE047" stroke="#F59E0B" strokeWidth="3" />
            <circle cx="43" cy="46" r="2.6" fill="#92400E" />
            <circle cx="57" cy="46" r="2.6" fill="#92400E" />
            <path d="M43 56 Q50 62 57 56" stroke="#92400E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </>
        );
      case 'saroukh':
        return (
          <>
            <polygon points="36,68 20,82 36,80" fill="#EF4444" />
            <polygon points="64,68 80,82 64,80" fill="#EF4444" />
            <path d="M50 12 Q68 34 64 76 L36 76 Q32 34 50 12 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
            <path d="M50 12 Q60 24 62 32 L38 32 Q40 24 50 12 Z" fill="#EF4444" />
            <circle cx="50" cy="48" r="9" fill="#38BDF8" stroke="#0284C7" strokeWidth="3" />
            <polygon points="42,76 58,76 50,92" fill="#F97316" />
          </>
        );
      case 'difda':
        return (
          <>
            <circle cx="34" cy="34" r="10" fill="#22C55E" />
            <circle cx="66" cy="34" r="10" fill="#22C55E" />
            <circle cx="34" cy="34" r="5" fill="#FFFFFF" />
            <circle cx="66" cy="34" r="5" fill="#FFFFFF" />
            <circle cx="34" cy="34" r="2.5" fill="#0F172A" />
            <circle cx="66" cy="34" r="2.5" fill="#0F172A" />
            <ellipse cx="50" cy="58" rx="30" ry="22" fill="#16A34A" />
            <ellipse cx="50" cy="64" rx="20" ry="13" fill="#BBF7D0" />
            <path d="M36 52 Q50 62 64 52" stroke="#14532D" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        );
      case 'taira':
        return (
          <>
            <polygon points="42,46 14,32 22,52 46,56" fill="#0EA5E9" />
            <polygon points="58,46 86,32 78,52 54,56" fill="#0284C7" />
            <ellipse cx="50" cy="50" rx="11" ry="32" fill="#F8FAFC" stroke="#0284C7" strokeWidth="2.5" />
            <circle cx="50" cy="30" r="4" fill="#38BDF8" />
            <polygon points="42,74 58,74 50,86" fill="#F97316" />
          </>
        );
      case 'dharf':
        return (
          <>
            <rect x="14" y="26" width="72" height="50" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
            <polyline points="16,28 50,56 84,28" fill="none" stroke="#D97706" strokeWidth="3.5" strokeLinejoin="round" />
            <circle cx="50" cy="56" r="6" fill="#EF4444" />
          </>
        );
      case 'inab':
        return (
          <>
            <path d="M50 14 L50 26" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <path d="M50 20 Q64 12 68 24 Q58 28 50 20 Z" fill="#22C55E" />
            {[
              [38, 36], [50, 36], [62, 36],
              [34, 48], [46, 48], [58, 48], [66, 48],
              [40, 60], [50, 60], [60, 60],
              [45, 72], [55, 72], [50, 82],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="7.5" fill="#7C3AED" stroke="#5B21B6" strokeWidth="1.5" />
            ))}
          </>
        );
      case 'ghayma':
        return (
          <>
            <circle cx="34" cy="56" r="16" fill="#E0F2FE" />
            <circle cx="50" cy="44" r="20" fill="#FFFFFF" />
            <circle cx="68" cy="56" r="16" fill="#E0F2FE" />
            <rect x="30" y="54" width="42" height="18" rx="9" fill="#FFFFFF" />
            <circle cx="44" cy="52" r="2.5" fill="#334155" />
            <circle cx="56" cy="52" r="2.5" fill="#334155" />
            <path d="M46 58 Q50 62 54 58" stroke="#334155" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </>
        );
      case 'farasha':
        return (
          <>
            <ellipse cx="30" cy="40" rx="20" ry="17" fill="#EC4899" />
            <ellipse cx="70" cy="40" rx="20" ry="17" fill="#EC4899" />
            <ellipse cx="34" cy="66" rx="15" ry="13" fill="#F472B6" />
            <ellipse cx="66" cy="66" rx="15" ry="13" fill="#F472B6" />
            <circle cx="28" cy="39" r="5" fill="#FDE047" />
            <circle cx="72" cy="39" r="5" fill="#FDE047" />
            <rect x="46" y="28" width="8" height="46" rx="4" fill="#4C1D95" />
          </>
        );
      case 'qamar':
        return (
          <>
            <circle cx="50" cy="50" r="32" fill="#FEF08A" stroke="#FACC15" strokeWidth="3" />
            <circle cx="38" cy="40" r="6" fill="#FDE047" />
            <circle cx="62" cy="58" r="7" fill="#FDE047" />
            <circle cx="42" cy="62" r="4" fill="#FDE047" />
          </>
        );
      case 'kitab':
        return (
          <>
            <path d="M16 26 Q34 20 50 30 L50 78 Q34 68 16 74 Z" fill="#FFFFFF" stroke="#2563EB" strokeWidth="4" />
            <path d="M84 26 Q66 20 50 30 L50 78 Q66 68 84 74 Z" fill="#EFF6FF" stroke="#2563EB" strokeWidth="4" />
            <line x1="24" y1="40" x2="42" y2="42" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
            <line x1="24" y1="52" x2="42" y2="54" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
            <line x1="58" y1="42" x2="76" y2="40" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'laymoun':
        return (
          <>
            <ellipse cx="50" cy="54" rx="32" ry="22" transform="rotate(-18 50 54)" fill="#FACC15" stroke="#EAB308" strokeWidth="3" />
            <path d="M62 28 Q74 16 80 28 Q70 36 62 28 Z" fill="#22C55E" />
            <ellipse cx="42" cy="46" rx="8" ry="4" transform="rotate(-18 42 46)" fill="#FEF08A" />
          </>
        );
      case 'mawz':
        return (
          <>
            <path d="M26 70 Q56 76 74 22 Q82 32 76 54 Q62 84 24 76 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
            <rect x="70" y="18" width="6" height="8" rx="2" fill="#78350F" />
          </>
        );
      case 'najma':
        return (
          <polygon
            points="50,12 61,38 89,38 66,55 75,84 50,67 25,84 34,55 11,38 39,38"
            fill="#FBBF24"
            stroke="#D97706"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        );
      case 'hilal':
        return (
          <path
            d="M62 16 C36 18, 22 40, 26 62 C30 82, 52 90, 74 78 C54 80, 40 66, 42 46 C44 30, 52 20, 62 16 Z"
            fill="#FDE047"
            stroke="#EAB308"
            strokeWidth="3"
          />
        );
      case 'warda':
        return (
          <>
            <line x1="50" y1="48" x2="50" y2="88" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="62" cy="70" rx="10" ry="5" transform="rotate(-25 62 70)" fill="#22C55E" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx={50 + 16 * Math.cos((deg * Math.PI) / 180)}
                cy={38 + 16 * Math.sin((deg * Math.PI) / 180)}
                r="11"
                fill="#F43F5E"
              />
            ))}
            <circle cx="50" cy="38" r="10" fill="#FACC15" />
          </>
        );
      case 'yad':
        return (
          <>
            <rect x="34" y="42" width="34" height="34" rx="12" fill="#FDBA74" />
            <rect x="24" y="46" width="12" height="20" rx="6" transform="rotate(-35 24 46)" fill="#FDBA74" />
            <rect x="34" y="20" width="8" height="28" rx="4" fill="#FDBA74" />
            <rect x="44" y="14" width="8" height="32" rx="4" fill="#FDBA74" />
            <rect x="54" y="18" width="8" height="28" rx="4" fill="#FDBA74" />
            <rect x="63" y="26" width="7" height="24" rx="3.5" fill="#FDBA74" />
          </>
        );
      case 'bayt':
        return (
          <>
            <polygon points="14,48 50,16 86,48" fill="#EF4444" />
            <rect x="24" y="48" width="52" height="38" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
            <rect x="42" y="60" width="16" height="26" rx="3" fill="#92400E" />
            <rect x="29" y="56" width="10" height="10" rx="2" fill="#38BDF8" />
            <rect x="61" y="56" width="10" height="10" rx="2" fill="#38BDF8" />
          </>
        );
      case 'nahr':
        return (
          <>
            <rect x="10" y="16" width="80" height="70" rx="14" fill="#DCFCE7" />
            <path d="M34 16 Q64 40 36 58 Q18 72 48 86 L70 86 Q44 70 62 56 Q82 38 56 16 Z" fill="#0EA5E9" />
          </>
        );
      case 'bahr':
        return (
          <>
            <rect x="10" y="16" width="80" height="70" rx="14" fill="#BAE6FD" />
            <path d="M10 56 Q25 44 40 56 T70 56 T90 56 L90 86 L10 86 Z" fill="#0284C7" />
            <path d="M10 68 Q25 58 40 68 T70 68 T90 68 L90 86 L10 86 Z" fill="#0369A1" />
            <circle cx="72" cy="30" r="9" fill="#FDE047" />
          </>
        );
      case 'jabal':
        return (
          <>
            <polygon points="14,82 46,24 78,82" fill="#78716C" />
            <polygon points="44,82 68,36 90,82" fill="#A8A29E" />
            <polygon points="36,42 46,24 56,42 50,39 46,43 42,39" fill="#FFFFFF" />
          </>
        );
      case 'tamr':
        return (
          <>
            <ellipse cx="38" cy="54" rx="14" ry="22" transform="rotate(-22 38 54)" fill="#78350F" />
            <ellipse cx="62" cy="54" rx="14" ry="22" transform="rotate(22 62 54)" fill="#92400E" />
            <ellipse cx="50" cy="48" rx="13" ry="22" fill="#B45309" />
          </>
        );
      default:
        return <circle cx="50" cy="50" r="30" fill="#38BDF8" />;
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      {renderScene()}
    </svg>
  );
};
