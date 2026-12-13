import React from 'react';

export const WorldBackdrop: React.FC<{ worldId: number }> = ({ worldId }) => {
  if (worldId === 1) {
    // جزيرة الاكتشاف: ocean waves, sunny island, palm trees, clouds
    return (
      <svg className="world-bg-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E0F7FA" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#sky1)" />
        <circle cx="680" cy="80" r="48" fill="#FDE047" opacity="0.85" />
        <ellipse cx="140" cy="85" rx="60" ry="22" fill="#FFFFFF" opacity="0.85" />
        <ellipse cx="170" cy="76" rx="40" ry="24" fill="#FFFFFF" opacity="0.9" />
        <ellipse cx="480" cy="110" rx="52" ry="18" fill="#FFFFFF" opacity="0.75" />
        <path d="M0 320 Q160 285 320 320 T640 320 T800 320 L800 450 L0 450 Z" fill="#38BDF8" opacity="0.35" />
        <path d="M80 370 Q240 270 420 370 Z" fill="#FDE68A" />
        <path d="M480 390 Q640 295 790 390 Z" fill="#A7F3D0" />
        <path d="M230 330 Q242 260 260 220" stroke="#92400E" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d="M260 220 Q220 200 205 225 Q235 225 260 220 Z" fill="#22C55E" />
        <path d="M260 220 Q295 198 312 224 Q282 225 260 220 Z" fill="#16A34A" />
        <path d="M260 220 Q255 182 280 185 Q272 206 260 220 Z" fill="#4ADE80" />
      </svg>
    );
  }

  if (worldId === 2) {
    // غابة التوائم: rolling emerald hills, twin trees, glowing fireflies
    return (
      <svg className="world-bg-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ECFDF5" />
            <stop offset="100%" stopColor="#A7F3D0" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#sky2)" />
        <path d="M0 330 Q220 240 440 330 T800 310 L800 450 L0 450 Z" fill="#6EE7B7" opacity="0.6" />
        <path d="M0 370 Q280 300 560 370 T800 360 L800 450 L0 450 Z" fill="#34D399" opacity="0.55" />
        {/* Twin trees */}
        <rect x="115" y="250" width="22" height="100" rx="8" fill="#92400E" />
        <circle cx="126" cy="230" r="46" fill="#10B981" />
        <circle cx="98" cy="248" r="30" fill="#059669" />
        <rect x="645" y="240" width="22" height="110" rx="8" fill="#92400E" />
        <circle cx="656" cy="220" r="48" fill="#10B981" />
        <circle cx="686" cy="242" r="32" fill="#059669" />
        <circle cx="340" cy="140" r="6" fill="#FDE047" opacity="0.8" />
        <circle cx="490" cy="175" r="5" fill="#FDE047" opacity="0.7" />
        <circle cx="240" cy="190" r="4" fill="#FDE047" opacity="0.75" />
      </svg>
    );
  }

  if (worldId === 3) {
    // مدينة الأشكال: friendly pastel domes, geometric towers, arches
    return (
      <svg className="world-bg-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5F3FF" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#sky3)" />
        <rect x="70" y="220" width="90" height="190" rx="14" fill="#C4B5FD" opacity="0.75" />
        <path d="M70 225 Q115 175 160 225 Z" fill="#A78BFA" />
        <rect x="190" y="260" width="110" height="150" rx="14" fill="#FBCFE8" opacity="0.75" />
        <rect x="520" y="210" width="100" height="200" rx="14" fill="#C4B5FD" opacity="0.75" />
        <path d="M520 215 Q570 160 620 215 Z" fill="#8B5CF6" opacity="0.75" />
        <rect x="640" y="250" width="95" height="160" rx="14" fill="#FDE68A" opacity="0.7" />
        <rect x="0" y="380" width="800" height="70" fill="#A78BFA" opacity="0.35" />
      </svg>
    );
  }

  if (worldId === 4) {
    // وادي الأصوات والكلمات: warm sunset valley, musical waves, golden meadows
    return (
      <svg className="world-bg-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#sky4)" />
        <circle cx="400" cy="175" r="76" fill="#FDBA74" opacity="0.55" />
        <path d="M0 320 Q200 250 400 320 T800 300 L800 450 L0 450 Z" fill="#FCD34D" opacity="0.55" />
        <path d="M0 370 Q260 315 540 370 T800 360 L800 450 L0 450 Z" fill="#FB923C" opacity="0.35" />
        <path d="M120 120 Q160 95 200 120 T280 120" stroke="#F59E0B" strokeWidth="5" fill="none" opacity="0.4" strokeLinecap="round" />
        <path d="M530 100 Q575 75 620 100 T710 100" stroke="#EC4899" strokeWidth="5" fill="none" opacity="0.35" strokeLinecap="round" />
      </svg>
    );
  }

  // World 5: قمة الخبراء — starry golden aurora mountain summit
  return (
    <svg className="world-bg-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky5" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDF2F8" />
          <stop offset="100%" stopColor="#E9D5FF" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#sky5)" />
      <polygon points="80,450 260,180 440,450" fill="#C084FC" opacity="0.35" />
      <polygon points="340,450 540,145 740,450" fill="#F472B6" opacity="0.3" />
      <polygon points="496,210 540,145 584,210 560,200 540,214 520,200" fill="#FFFFFF" opacity="0.85" />
      <polygon points="150,70 156,85 172,85 159,94 164,110 150,100 136,110 141,94 128,85 144,85" fill="#FBBF24" opacity="0.7" />
      <polygon points="650,65 655,78 669,78 658,86 662,99 650,91 638,99 642,86 631,78 645,78" fill="#FBBF24" opacity="0.7" />
    </svg>
  );
};

export const WorldEmblem: React.FC<{ worldId: number; size?: number }> = ({ worldId, size = 72 }) => {
  const colors = ['', '#0EA5E9', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899'];
  const c = colors[worldId] ?? '#0EA5E9';

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill={c} opacity="0.16" />
      <circle cx="40" cy="40" r="28" fill={c} />
      {worldId === 1 && (
        <>
          <path d="M22 52 Q40 34 58 52 Z" fill="#FDE047" />
          <path d="M40 44 L40 24" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 24 Q28 18 24 27 Q34 28 40 24 Z" fill="#22C55E" />
          <path d="M40 24 Q52 18 56 27 Q46 28 40 24 Z" fill="#4ADE80" />
        </>
      )}
      {worldId === 2 && (
        <>
          <circle cx="32" cy="36" r="12" fill="#A7F3D0" />
          <circle cx="48" cy="36" r="12" fill="#6EE7B7" />
          <rect x="30" y="44" width="6" height="14" rx="3" fill="#78350F" />
          <rect x="44" y="44" width="6" height="14" rx="3" fill="#78350F" />
        </>
      )}
      {worldId === 3 && (
        <>
          <rect x="24" y="34" width="32" height="24" rx="5" fill="#EDE9FE" />
          <polygon points="20,36 40,18 60,36" fill="#FDE047" />
          <rect x="35" y="44" width="10" height="14" rx="3" fill="#6D28D9" />
        </>
      )}
      {worldId === 4 && (
        <>
          <circle cx="34" cy="48" r="8" fill="#FEF3C7" />
          <circle cx="50" cy="44" r="8" fill="#FEF3C7" />
          <path d="M40 48 L40 24 L56 20 L56 44" stroke="#FEF3C7" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      )}
      {worldId === 5 && (
        <path
          d="M22 52 L28 28 L40 40 L52 28 L58 52 Z"
          fill="#FDE047"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const StarIcon: React.FC<{ filled: boolean; size?: number }> = ({ filled, size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
    <polygon
      points="18,3 22.5,12.5 33,14 25.4,21.4 27.2,32 18,26.9 8.8,32 10.6,21.4 3,14 13.5,12.5"
      fill={filled ? '#FBBF24' : '#E2E8F0'}
      stroke={filled ? '#D97706' : '#CBD5E1'}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

export const BadgeArt: React.FC<{ color: string; unlocked: boolean; size?: number }> = ({
  color,
  unlocked,
  size = 64,
}) => (
  <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
    <circle cx="40" cy="40" r="34" fill={unlocked ? color : '#CBD5E1'} />
    <circle cx="40" cy="40" r="27" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="5 4" />
    <polygon
      points="40,18 46,31 60,33 50,43 52,57 40,50 28,57 30,43 20,33 34,31"
      fill={unlocked ? '#FEF08A' : '#94A3B8'}
    />
  </svg>
);
