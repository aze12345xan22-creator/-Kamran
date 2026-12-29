import { useState } from 'react';
import { User } from 'lucide-react';
import type { Character } from '../game/types';

export type BubbleTone = 'speech' | 'ne' | 'uf' | 'normal' | 'miss';
export type CharacterAnim = 'none' | 'jump' | 'uf' | 'shake';

interface CharacterCardProps {
  character: Character;
  bubbleText?: string | null;
  bubbleTone?: BubbleTone;
  bubbleKey?: string | number;
  roleLabel?: string | null;
  isHighlighted?: boolean;
  isDimmed?: boolean;
  animation?: CharacterAnim;
  floatingScore?: string | null;
  floatingKey?: number;
  actionHint?: string | null;
  onClick?: () => void;
  disabled?: boolean;
  compact?: boolean;
}

const BUBBLE_STYLES: Record<BubbleTone, { bg: string; tail: string; text: string }> = {
  speech: {
    bg: 'bg-[#FFFDF7] border-[#241D17]',
    tail: 'bg-[#FFFDF7] border-[#241D17]',
    text: 'text-[#241D17] font-semibold',
  },
  ne: {
    bg: 'bg-[#FDE08D] border-[#241D17]',
    tail: 'bg-[#FDE08D] border-[#241D17]',
    text: 'text-[#241D17] font-extrabold text-xl sm:text-2xl tracking-tight',
  },
  uf: {
    bg: 'bg-[#FCA5A5] border-[#241D17]',
    tail: 'bg-[#FCA5A5] border-[#241D17]',
    text: 'text-[#241D17] font-extrabold text-xl sm:text-2xl tracking-tight',
  },
  normal: {
    bg: 'bg-[#D6F0DC] border-[#241D17]',
    tail: 'bg-[#D6F0DC] border-[#241D17]',
    text: 'text-[#1E3B25] font-semibold',
  },
  miss: {
    bg: 'bg-[#FEE2E2] border-[#991B1B]',
    tail: 'bg-[#FEE2E2] border-[#991B1B]',
    text: 'text-[#7F1D1D] font-bold',
  },
};

export function CharacterCard({
  character,
  bubbleText,
  bubbleTone = 'speech',
  bubbleKey = 0,
  roleLabel,
  isHighlighted = false,
  isDimmed = false,
  animation = 'none',
  floatingScore,
  floatingKey = 0,
  actionHint,
  onClick,
  disabled = false,
  compact = false,
}: CharacterCardProps) {
  const [imgError, setImgError] = useState(false);

  const animClass =
    animation === 'jump'
      ? 'anim-jump'
      : animation === 'uf'
      ? 'anim-uf'
      : animation === 'shake'
      ? 'anim-shake'
      : '';

  const bubbleStyle = BUBBLE_STYLES[bubbleTone];
  const interactive = Boolean(onClick) && !disabled;

  return (
    <div
      className={`relative flex flex-col items-center pt-20 sm:pt-24 transition-opacity duration-200 ${
        isDimmed ? 'opacity-65' : 'opacity-100'
      }`}
    >
      {/* Speech Bubble */}
      {bubbleText && (
        <div
          key={bubbleKey}
          role="status"
          aria-live="polite"
          className={`anim-bubble-pop pointer-events-none absolute top-0 left-1/2 z-20 w-[min(220px,44vw)] sm:w-[235px] rounded-2xl border-[3px] px-3.5 py-2.5 text-center leading-snug comic-shadow-sm ${bubbleStyle.bg}`}
        >
          <p className={`text-sm sm:text-[15px] ${bubbleStyle.text}`}>{bubbleText}</p>
          <span
            aria-hidden="true"
            className={`absolute -bottom-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-r-[3px] border-b-[3px] ${bubbleStyle.tail}`}
          />
        </div>
      )}

      {/* Floating score feedback */}
      {floatingScore && (
        <div
          key={floatingKey}
          aria-hidden="true"
          className="anim-float-score pointer-events-none absolute top-14 left-1/2 z-30 font-display text-xl font-extrabold text-[#B84A1E] tabular-nums drop-shadow-[0_2px_0_#FFFDF7]"
        >
          {floatingScore}
        </div>
      )}

      {/* Character Frame */}
      <button
        type="button"
        onClick={interactive ? onClick : undefined}
        disabled={!interactive}
        className={`group relative w-full max-w-[210px] overflow-hidden rounded-2xl border-[3px] bg-[#FFFDF7] text-left transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#B84A1E]/40 ${animClass} ${
          isHighlighted
            ? 'border-[#B84A1E] comic-shadow-lg -translate-y-1.5 ring-4 ring-[#FDE08D]/85'
            : 'border-[#241D17] comic-shadow'
        } ${interactive ? 'cursor-pointer hover:-translate-y-1' : 'cursor-default'}`}
      >
        <div
          className={`relative w-full overflow-hidden ${
            compact ? 'aspect-[4/4]' : 'aspect-square'
          } ${character.backdropClass}`}
        >
          {!imgError ? (
            <img
              src={character.image}
              alt={`${character.name} — ${character.role}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-[#241D17]">
              <User className="h-12 w-12 opacity-75" strokeWidth={2.2} />
              <span className="font-display text-lg font-bold">{character.name}</span>
            </div>
          )}

          {actionHint && (
            <div className="anim-prompt-pulse absolute inset-x-2 bottom-2 rounded-xl border-2 border-[#241D17] bg-[#FDE08D] px-2.5 py-1.5 text-center font-display text-xs sm:text-sm font-extrabold text-[#241D17] comic-shadow-sm whitespace-nowrap">
              {actionHint}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t-[3px] border-[#241D17] bg-[#FFFDF7] px-3 py-2">
          <span className="font-display text-base font-bold text-[#241D17] truncate">
            {character.name}
          </span>
          <span className="text-xs font-medium text-[#6B5A48] whitespace-nowrap shrink-0">
            {roleLabel || character.role}
          </span>
        </div>
      </button>
    </div>
  );
}
