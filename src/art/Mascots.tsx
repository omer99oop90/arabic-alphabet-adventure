import React from 'react';
import type { AvatarId } from '../types/game';

export type MascotMood = 'happy' | 'cheering' | 'thinking' | 'encouraging';

interface MascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

/**
 * لبيب الثعلب الصغير — Friendly orange cartoon fox companion with expressive ears & scarf
 */
export const LabibFox: React.FC<MascotProps> = ({ mood = 'happy', size = 120, className }) => {
  const isCheering = mood === 'cheering';
  const isThinking = mood === 'thinking';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      className={className}
      aria-label="لبيب الثعلب الصغير"
    >
      <defs>
        <linearGradient id="foxFur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF9233" />
          <stop offset="100%" stopColor="#E65C00" />
        </linearGradient>
        <linearGradient id="foxBelly" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="100%" stopColor="#FFEDD5" />
        </linearGradient>
      </defs>
      {/* Tail */}
      <path
        d="M112 122 C148 118, 152 82, 132 76 C118 72, 108 92, 105 112 Z"
        fill="url(#foxFur)"
      />
      <path d="M132 76 C146 78, 149 92, 138 99 C130 92, 126 84, 132 76 Z" fill="#FFF7ED" />

      {/* Body */}
      <ellipse cx="80" cy="122" rx="34" ry="26" fill="url(#foxFur)" />
      <ellipse cx="80" cy="126" rx="20" ry="18" fill="url(#foxBelly)" />

      {/* Paws */}
      <ellipse
        cx={isCheering ? 42 : 52}
        cy={isCheering ? 96 : 120}
        rx="10"
        ry="14"
        transform={isCheering ? 'rotate(-35 42 96)' : 'rotate(15 52 120)'}
        fill="#E65C00"
      />
      <ellipse
        cx={isCheering ? 118 : 108}
        cy={isCheering ? 96 : 120}
        rx="10"
        ry="14"
        transform={isCheering ? 'rotate(35 118 96)' : 'rotate(-15 108 120)'}
        fill="#E65C00"
      />

      {/* Teal Adventure Scarf */}
      <path d="M52 103 Q80 116 108 103 L103 113 Q80 124 57 113 Z" fill="#0EA5E9" />
      <path d="M90 109 L104 128 L92 132 L82 113 Z" fill="#0284C7" />

      {/* Ears */}
      <path d="M38 64 L32 20 L66 44 Z" fill="url(#foxFur)" />
      <path d="M41 56 L38 29 L59 45 Z" fill="#FDE68A" />
      <path d="M122 64 L128 20 L94 44 Z" fill="url(#foxFur)" />
      <path d="M119 56 L122 29 L101 45 Z" fill="#FDE68A" />

      {/* Head */}
      <ellipse cx="80" cy="70" rx="44" ry="36" fill="url(#foxFur)" />
      {/* White cheek patches */}
      <path d="M36 74 Q58 68 80 86 Q60 104 42 90 Z" fill="url(#foxBelly)" />
      <path d="M124 74 Q102 68 80 86 Q100 104 118 90 Z" fill="url(#foxBelly)" />

      {/* Rosy Cheeks */}
      <ellipse cx="52" cy="82" rx="7" ry="4.5" fill="#FB7185" opacity="0.55" />
      <ellipse cx="108" cy="82" rx="7" ry="4.5" fill="#FB7185" opacity="0.55" />

      {/* Eyes */}
      {isCheering ? (
        <>
          <path d="M54 64 Q61 56 68 64" stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M92 64 Q99 56 106 64" stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="61" cy="64" r="7.5" fill="#1E293B" />
          <circle cx="58.5" cy="61.5" r="2.6" fill="#FFFFFF" />
          <circle cx="99" cy="64" r="7.5" fill="#1E293B" />
          <circle cx="96.5" cy="61.5" r="2.6" fill="#FFFFFF" />
        </>
      )}

      {/* Eyebrows when thinking */}
      {isThinking && (
        <>
          <path d="M53 52 Q61 48 69 52" stroke="#9A3412" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M91 50 Q99 53 107 49" stroke="#9A3412" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}

      {/* Nose & Smile */}
      <ellipse cx="80" cy="79" rx="6.5" ry="4.5" fill="#1E293B" />
      <ellipse cx="78.5" cy="77.5" rx="2" ry="1.2" fill="#94A3B8" />
      <path
        d={
          mood === 'encouraging'
            ? 'M72 88 Q80 93 88 88'
            : 'M70 86 Q80 96 90 86'
        }
        stroke="#1E293B"
        strokeWidth="3.2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
};

/**
 * نجمة البومة الحكيمة — Wise friendly lavender-blue owl wearing golden glasses
 */
export const NajmaOwl: React.FC<MascotProps> = ({ mood = 'happy', size = 110, className }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      className={className}
      aria-label="نجمة البومة الحكيمة"
    >
      <defs>
        <linearGradient id="owlBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>

      {/* Ear Tufts */}
      <path d="M40 44 L30 20 L60 34 Z" fill="#5B21B6" />
      <path d="M120 44 L130 20 L100 34 Z" fill="#5B21B6" />

      {/* Body */}
      <ellipse cx="80" cy="92" rx="48" ry="52" fill="url(#owlBody)" />

      {/* Wings */}
      <ellipse
        cx={mood === 'cheering' ? 28 : 34}
        cy={mood === 'cheering' ? 84 : 98}
        rx="14"
        ry="28"
        transform={mood === 'cheering' ? 'rotate(35 28 84)' : 'rotate(12 34 98)'}
        fill="#5B21B6"
      />
      <ellipse
        cx={mood === 'cheering' ? 132 : 126}
        cy={mood === 'cheering' ? 84 : 98}
        rx="14"
        ry="28"
        transform={mood === 'cheering' ? 'rotate(-35 132 84)' : 'rotate(-12 126 98)'}
        fill="#5B21B6"
      />

      {/* Belly */}
      <ellipse cx="80" cy="108" rx="30" ry="30" fill="#EDE9FE" />
      <path d="M66 96 Q73 102 80 96 Q87 102 94 96" stroke="#C4B5FD" strokeWidth="3" fill="none" />
      <path d="M62 110 Q71 116 80 110 Q89 116 98 110" stroke="#C4B5FD" strokeWidth="3" fill="none" />

      {/* Eye Circles & Gold Glasses */}
      <circle cx="60" cy="64" r="19" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="4" />
      <circle cx="100" cy="64" r="19" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="4" />
      <line x1="79" y1="64" x2="81" y2="64" stroke="#F59E0B" strokeWidth="5" />

      {/* Pupils */}
      <circle cx="62" cy="64" r="8" fill="#1E293B" />
      <circle cx="59" cy="61" r="3" fill="#FFFFFF" />
      <circle cx="98" cy="64" r="8" fill="#1E293B" />
      <circle cx="95" cy="61" r="3" fill="#FFFFFF" />

      {/* Beak */}
      <path d="M73 74 L87 74 L80 87 Z" fill="#F59E0B" />

      {/* Feet */}
      <path d="M58 142 L52 152 M62 142 L62 153 M66 142 L70 152" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
      <path d="M94 142 L90 152 M98 142 L98 153 M102 142 L108 152" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
};

export const AvatarArt: React.FC<{ avatar: AvatarId; size?: number }> = ({ avatar, size = 64 }) => {
  if (avatar === 'fox') return <LabibFox size={size} />;
  if (avatar === 'owl') return <NajmaOwl size={size} />;

  if (avatar === 'lion') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" aria-label="أسد">
        <circle cx="50" cy="52" r="38" fill="#D97706" />
        <circle cx="30" cy="24" r="9" fill="#F59E0B" />
        <circle cx="70" cy="24" r="9" fill="#F59E0B" />
        <circle cx="50" cy="54" r="26" fill="#FCD34D" />
        <circle cx="40" cy="48" r="4" fill="#1E293B" />
        <circle cx="60" cy="48" r="4" fill="#1E293B" />
        <polygon points="44,58 56,58 50,65" fill="#9A3412" />
        <path d="M42 69 Q50 75 58 69" stroke="#78350F" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (avatar === 'rabbit') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" aria-label="أرنب">
        <ellipse cx="37" cy="26" rx="8" ry="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <ellipse cx="63" cy="26" rx="8" ry="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <ellipse cx="37" cy="26" rx="4" ry="14" fill="#FDA4AF" />
        <ellipse cx="63" cy="26" rx="4" ry="14" fill="#FDA4AF" />
        <circle cx="50" cy="60" r="28" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <circle cx="40" cy="55" r="4" fill="#1E293B" />
        <circle cx="60" cy="55" r="4" fill="#1E293B" />
        <ellipse cx="50" cy="63" rx="4" ry="3" fill="#FB7185" />
        <path d="M43 70 Q50 76 57 70" stroke="#475569" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (avatar === 'butterfly') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" aria-label="فراشة">
        <ellipse cx="30" cy="42" rx="22" ry="18" fill="#EC4899" />
        <ellipse cx="70" cy="42" rx="22" ry="18" fill="#EC4899" />
        <ellipse cx="34" cy="66" rx="16" ry="14" fill="#F472B6" />
        <ellipse cx="66" cy="66" rx="16" ry="14" fill="#F472B6" />
        <circle cx="28" cy="40" r="6" fill="#FDE047" />
        <circle cx="72" cy="40" r="6" fill="#FDE047" />
        <rect x="45" y="30" width="10" height="44" rx="5" fill="#4C1D95" />
        <circle cx="50" cy="28" r="8" fill="#6D28D9" />
        <circle cx="47" cy="27" r="2" fill="#FFFFFF" />
        <circle cx="53" cy="27" r="2" fill="#FFFFFF" />
      </svg>
    );
  }

  // Dolphin
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label="دلفين">
      <circle cx="50" cy="50" r="42" fill="#BAE6FD" />
      <path d="M24 62 Q40 24 72 38 Q84 44 86 52 Q72 54 64 58 Q56 76 34 74 Z" fill="#0284C7" />
      <path d="M38 62 Q52 44 68 50 Q56 64 38 62 Z" fill="#E0F2FE" />
      <circle cx="66" cy="44" r="3" fill="#0F172A" />
      <circle cx="65" cy="43" r="1" fill="#FFFFFF" />
    </svg>
  );
};
