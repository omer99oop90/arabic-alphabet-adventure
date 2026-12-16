import React from 'react';

interface PropArtProps {
  variant: 'shell' | 'gem' | 'crate' | 'leaf';
  color?: string;
  size?: number;
}

/**
 * Custom 2D cartoon SVG props for letter option cards so choices look like
 * genuine illustrated game objects rather than plain white boxes.
 */
export const LetterPropArt: React.FC<PropArtProps> = ({
  variant,
  color = '#0EA5E9',
  size = 92,
}) => {
  if (variant === 'shell') {
    return (
      <svg className="prop-bg-svg" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <path
          d="M50 12 C22 14, 10 38, 16 64 C20 78, 34 86, 50 86 C66 86, 80 78, 84 64 C90 38, 78 14, 50 12 Z"
          fill="#FFFBEB"
          stroke={color}
          strokeWidth="4"
        />
        <path d="M50 14 L50 84 M34 18 L42 82 M66 18 L58 82 M20 34 L36 78 M80 34 L64 78" stroke={color} strokeWidth="2" opacity="0.22" />
        <ellipse cx="50" cy="86" rx="18" ry="6" fill={color} opacity="0.25" />
      </svg>
    );
  }

  if (variant === 'crate') {
    return (
      <svg className="prop-bg-svg" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <rect x="8" y="8" width="84" height="84" rx="16" fill="#FEF3C7" stroke="#D97706" strokeWidth="4.5" />
        <rect x="16" y="16" width="68" height="68" rx="10" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.5" />
        <line x1="12" y1="12" x2="22" y2="22" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
        <line x1="88" y1="12" x2="78" y2="22" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
        <line x1="12" y1="88" x2="22" y2="78" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
        <line x1="88" y1="88" x2="78" y2="78" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'leaf') {
    return (
      <svg className="prop-bg-svg" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <path
          d="M50 8 C78 14, 90 38, 86 64 C82 82, 66 90, 50 90 C34 90, 18 82, 14 64 C10 38, 22 14, 50 8 Z"
          fill="#F0FDF4"
          stroke="#22C55E"
          strokeWidth="4"
        />
        <path d="M50 14 Q52 50 50 88" stroke="#86EFAC" strokeWidth="3" fill="none" />
      </svg>
    );
  }

  // gem
  return (
    <svg className="prop-bg-svg" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <polygon
        points="28,12 72,12 90,38 50,90 10,38"
        fill="#FFFFFF"
        stroke={color}
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <polygon points="28,12 72,12 62,34 38,34" fill={color} opacity="0.14" />
    </svg>
  );
};
