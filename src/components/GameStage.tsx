import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHARACTERS,
  CHARACTER_MAP,
  COURTYARD_BG,
  DIFFICULTY_CONFIG,
  pickDialoguePair,
  pickNextDialogue,
  pickRandom,
} from '../game/data';
import {
  playCombo,
  playGameOver,
  playNe,
  playNormalPass,
  playSpeak,
  playUf,
  playWrong,
} from '../game/sound';
import type {
  CharacterId,
  DialogueEntry,
  Difficulty,
  RoundStage,
} from '../game/types';
import { CharacterCard, type BubbleTone, type CharacterAnim } from './CharacterCard';

interface GameStageProps {
  difficulty: Difficulty;
  bestScore: number;
  soundOn: boolean;
  onToggleSound: () => void;
  onBackToMenu: () => void;
  onGameOver: (stats: {
    score: number;
    comboMax: number;
    combosCompleted: number;
    roundsCleared: number;
  }) => void;
}

interface RoundState {
  speakerId: CharacterId;
  listenerId: CharacterId;
  entry: DialogueEntry;
  stage: RoundStage;
  neLine: string;
  ufLine: string;
  normalReply: string;
  feedbackText: string | null;
}

const MAX_LIVES = 3;

export function GameStage({
  difficulty,
  bestScore,
  soundOn,
  onToggleSound,
  onBackToMenu,
  onGameOver,
}: GameStageProps) {
  const config = DIFFICULTY_CONFIG[difficulty];

  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [comboMax, setComboMax] = useState(0);
  const [combosCompleted, setCombosCompleted] = useState(0);
  const [roundsCleared, setRoundsCleared] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [roundNumber, setRoundNumber] = useState(1);
  const [timeLeftMs, setTimeLeftMs] = useState(config.timeLimitMs);
  const [floatData, setFloatData] = useState<{
    charId: CharacterId;
    text: string;
    key: number;
  } | null>(null);
  const [anims, setAnims] = useState<Partial<Record<CharacterId, CharacterAnim>>>({});

  const recentTextsRef = useRef<string[]>([]);
  const nextTimerRef = useRef<number | null>(null);
  const tickIntervalRef = useRef<number | null>(null);
  const deadlineRef = useRef<number>(Date.now() + config.timeLimitMs);
  const roundStartRef = useRef<number>(Date.now());
  const gameEndedRef = useRef(false);

  const createRound = useCallback((prevSpeakerId?: CharacterId): RoundState => {
    const { speaker, listener } = pickDialoguePair(prevSpeakerId);
    const entry = pickNextDialogue(recentTextsRef.current);
    recentTextsRef.current = [...recentTextsRef.current.slice(-7), entry.text];
    return {
      speakerId: speaker.id,
      listenerId: listener.id,
      entry,
      stage: 'WAIT_NE',
      neLine: pickRandom(listener.neLines),
      ufLine: pickRandom(speaker.ufLines),
      normalReply: pickRandom(listener.normalReplies),
      feedbackText: null,
    };
  }, []);

  const [round, setRound] = useState<RoundState>(() => createRound());

  const clearTimers = useCallback(() => {
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
    if (tickIntervalRef.current !== null) {
      window.clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
  }, []);

  const triggerAnim = useCallback((charId: CharacterId, anim: CharacterAnim) => {
    setAnims((prev) => ({ ...prev, [charId]: anim }));
    window.setTimeout(() => {
      setAnims((prev) => ({ ...prev, [charId]: 'none' }));
    }, 460);
  }, []);

  const showFloat = useCallback((charId: CharacterId, text: string) => {
    setFloatData({ charId, text, key: Date.now() + Math.random() });
  }, []);

  const finishGame = useCallback(
    (finalScore: number, maxCombo: number, totalCombos: number, totalRounds: number) => {
      if (gameEndedRef.current) return;
      gameEndedRef.current = true;
      clearTimers();
      playGameOver();
      window.setTimeout(() => {
        onGameOver({
          score: finalScore,
          comboMax: maxCombo,
          combosCompleted: totalCombos,
          roundsCleared: totalRounds,
        });
      }, 750);
    },
    [clearTimers, onGameOver]
  );

  const scheduleNextRound = useCallback(
    (prevSpeakerId: CharacterId, delayMs: number) => {
      if (nextTimerRef.current !== null) {
        window.clearTimeout(nextTimerRef.current);
      }
      nextTimerRef.current = window.setTimeout(() => {
        if (gameEndedRef.current) return;
        const next = createRound(prevSpeakerId);
        setRound(next);
        setRoundNumber((n) => n + 1);
        const now = Date.now();
        roundStartRef.current = now;
        deadlineRef.current = now + config.timeLimitMs;
        setTimeLeftMs(config.timeLimitMs);
        playSpeak();
      }, delayMs);
    },
    [config.timeLimitMs, createRound]
  );

  // Initial speak pop on mount
  useEffect(() => {
    playSpeak();
    const now = Date.now();
    roundStartRef.current = now;
    deadlineRef.current = now + config.timeLimitMs;
    return () => clearTimers();
  }, [clearTimers, config.timeLimitMs]);

  const handleMiss = useCallback(
    (reason: string) => {
      if (round.stage !== 'WAIT_NE' && round.stage !== 'WAIT_UF') return;
      clearTimers();
      playWrong();
      triggerAnim(round.speakerId, 'shake');
      triggerAnim(round.listenerId, 'shake');

      const nextLives = lives - 1;
      setLives(nextLives);
      setCombo(0);
      setRound((prev) => ({
        ...prev,
        stage: 'MISSED',
        feedbackText: reason,
      }));

      if (nextLives <= 0) {
        finishGame(score, comboMax, combosCompleted, roundsCleared);
      } else {
        scheduleNextRound(round.speakerId, 1150);
      }
    },
    [
      clearTimers,
      comboMax,
      combosCompleted,
      finishGame,
      lives,
      round,
      roundsCleared,
      scheduleNextRound,
      score,
      triggerAnim,
    ]
  );

  // Round timer
  useEffect(() => {
    if (round.stage !== 'WAIT_NE' && round.stage !== 'WAIT_UF') {
      if (tickIntervalRef.current !== null) {
        window.clearInterval(tickIntervalRef.current);
        tickIntervalRef.current = null;
      }
      return;
    }

    const startTimer = () => {
      if (tickIntervalRef.current !== null) {
        window.clearInterval(tickIntervalRef.current);
      }
      tickIntervalRef.current = window.setInterval(() => {
        const remaining = Math.max(0, deadlineRef.current - Date.now());
        setTimeLeftMs(remaining);
        if (remaining <= 0) {
          if (tickIntervalRef.current !== null) {
            window.clearInterval(tickIntervalRef.current);
            tickIntervalRef.current = null;
          }
          if (round.entry.isSempisem) {
            handleMiss(
              round.stage === 'WAIT_NE'
                ? 'Gecikdin! "Nə?!" demək lazım idi.'
                : 'Gecikdin! Deyən "Uf!" deməli idi.'
            );
          } else {
            handleMiss('Vaxt bitdi! Normal sözü keç.');
          }
        }
      }, 60);
    };

    startTimer();
    return () => {
      if (tickIntervalRef.current !== null) {
        window.clearInterval(tickIntervalRef.current);
        tickIntervalRef.current = null;
      }
    };
  }, [handleMiss, round.entry.isSempisem, round.stage]);

  const handleSayNe = useCallback(() => {
    if (round.stage !== 'WAIT_NE') return;

    if (!round.entry.isSempisem) {
      handleMiss('Bu səmpişəm deyildi!');
      return;
    }

    playNe();
    triggerAnim(round.listenerId, 'jump');
    // Give comfortable time window for the "Uf!" reply
    deadlineRef.current = Date.now() + Math.max(3200, config.timeLimitMs * 0.65);
    setTimeLeftMs(deadlineRef.current - Date.now());
    setRound((prev) => ({
      ...prev,
      stage: 'WAIT_UF',
      feedbackText: `İndi ${CHARACTER_MAP[prev.speakerId].name} "Uf!" desin!`,
    }));
  }, [config.timeLimitMs, handleMiss, round, triggerAnim]);

  const handleSayUf = useCallback(() => {
    if (round.stage !== 'WAIT_UF') return;

    clearTimers();
    playUf();
    triggerAnim(round.speakerId, 'uf');

    const newCombo = combo + 1;
    const elapsedMs = Date.now() - roundStartRef.current;
    const speedBonus = elapsedMs < config.timeLimitMs * 0.45 ? 30 : 0;
    const earned = Math.round((100 + newCombo * 20 + speedBonus) * config.scoreBonus);
    const nextScore = score + earned;
    const nextMaxCombo = Math.max(comboMax, newCombo);
    const nextCombos = combosCompleted + 1;
    const nextRounds = roundsCleared + 1;

    setCombo(newCombo);
    setComboMax(nextMaxCombo);
    setScore(nextScore);
    setCombosCompleted(nextCombos);
    setRoundsCleared(nextRounds);
    showFloat(round.speakerId, `+${earned}`);

    setRound((prev) => ({
      ...prev,
      stage: 'RESOLVED_COMBO',
      feedbackText: `${CHARACTER_MAP[prev.listenerId].name}: "${prev.neLine}" · ${CHARACTER_MAP[prev.speakerId].name}: "${prev.ufLine}"`,
    }));

    window.setTimeout(() => {
      playCombo();
    }, 180);

    scheduleNextRound(round.speakerId, 1150);
  }, [
    clearTimers,
    combo,
    comboMax,
    combosCompleted,
    config.scoreBonus,
    config.timeLimitMs,
    round,
    roundsCleared,
    scheduleNextRound,
    score,
    showFloat,
    triggerAnim,
  ]);

  const handlePassNormal = useCallback(() => {
    if (round.stage !== 'WAIT_NE') return;

    if (round.entry.isSempisem) {
      handleMiss('Bu səmpişəm idi! "Nə?!" deməli idin.');
      return;
    }

    clearTimers();
    playNormalPass();
    const earned = Math.round(50 * config.scoreBonus);
    setScore((s) => s + earned);
    setRoundsCleared((r) => r + 1);
    showFloat(round.listenerId, `+${earned}`);

    setRound((prev) => ({
      ...prev,
      stage: 'RESOLVED_NORMAL',
      feedbackText: 'Düzgündür — adi söhbət idi!',
    }));
    scheduleNextRound(round.speakerId, 880);
  }, [clearTimers, config.scoreBonus, handleMiss, round, scheduleNextRound, showFloat]);

  // Keyboard shortcuts for snappy play
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const key = event.key.toLowerCase();
      if (round.stage === 'WAIT_NE') {
        if (key === 'n' || key === 'arrowleft') {
          event.preventDefault();
          handleSayNe();
        } else if (key === ' ' || key === 'arrowright' || key === 'k') {
          event.preventDefault();
          handlePassNormal();
        }
      } else if (round.stage === 'WAIT_UF') {
        if (key === 'u' || key === ' ' || key === 'enter') {
          event.preventDefault();
          handleSayUf();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePassNormal, handleSayNe, handleSayUf, round.stage]);

  const speaker = CHARACTER_MAP[round.speakerId];
  const listener = CHARACTER_MAP[round.listenerId];
  const timerPct = Math.min(100, Math.max(0, (timeLeftMs / config.timeLimitMs) * 100));
  const timerLow = timerPct < 30 && (round.stage === 'WAIT_NE' || round.stage === 'WAIT_UF');

  const getCharacterProps = (charId: CharacterId) => {
    const isSpeaker = charId === round.speakerId;
    const isListener = charId === round.listenerId;

    let bubbleText: string | null = null;
    let bubbleTone: BubbleTone = 'speech';
    let roleLabel: string | null = null;
    let isHighlighted = false;
    let actionHint: string | null = null;
    let onClick: (() => void) | undefined;

    if (isSpeaker) {
      roleLabel = 'Deyən';
      if (round.stage === 'WAIT_NE') {
        bubbleText = round.entry.text;
        bubbleTone = 'speech';
        isHighlighted = true;
      } else if (round.stage === 'WAIT_UF') {
        bubbleText = round.entry.text;
        bubbleTone = 'speech';
        isHighlighted = true;
        actionHint = 'Buraya bas: Uf!';
        onClick = handleSayUf;
      } else if (round.stage === 'RESOLVED_COMBO') {
        bubbleText = round.ufLine;
        bubbleTone = 'uf';
        isHighlighted = true;
      } else if (round.stage === 'RESOLVED_NORMAL') {
        bubbleText = round.entry.text;
        bubbleTone = 'speech';
      } else if (round.stage === 'MISSED') {
        bubbleText = round.entry.isSempisem ? 'Uf...' : round.entry.text;
        bubbleTone = round.entry.isSempisem ? 'miss' : 'speech';
      }
    } else if (isListener) {
      roleLabel = 'Dinləyən';
      if (round.stage === 'WAIT_NE') {
        isHighlighted = false;
        actionHint = 'Nə?!';
        onClick = handleSayNe;
      } else if (round.stage === 'WAIT_UF') {
        bubbleText = round.neLine;
        bubbleTone = 'ne';
        isHighlighted = true;
      } else if (round.stage === 'RESOLVED_COMBO') {
        bubbleText = round.neLine;
        bubbleTone = 'ne';
      } else if (round.stage === 'RESOLVED_NORMAL') {
        bubbleText = round.normalReply;
        bubbleTone = 'normal';
        isHighlighted = true;
      } else if (round.stage === 'MISSED') {
        bubbleText = round.entry.isSempisem ? 'Nə?!' : round.normalReply;
        bubbleTone = 'miss';
      }
    }

    const isDimmed = !isSpeaker && !isListener;

    return {
      bubbleText,
      bubbleTone,
      roleLabel,
      isHighlighted,
      isDimmed,
      actionHint,
      onClick,
    };
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#F6EFE2]">
      {/* Compact Top Bar */}
      <header className="w-full border-b-[3px] border-[#241D17] bg-[#FFFDF7]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 py-3">
          <button
            type="button"
            onClick={onBackToMenu}
            className="comic-btn inline-flex items-center gap-2 rounded-xl border-2 border-[#241D17] bg-[#F6EFE2] px-3 py-1.5 text-sm font-bold text-[#241D17] comic-shadow-sm hover:bg-[#EFE3CC] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Menyu</span>
          </button>

          <div className="flex items-center gap-4 sm:gap-6 text-sm font-bold text-[#241D17] tabular-nums">
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="text-xs font-medium text-[#6B5A48]">Xal</span>
              <span className="font-display text-lg text-[#B84A1E]">{score}</span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-[#C9BAA1]">
              ·
            </span>
            <div className="hidden sm:flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="text-xs font-medium text-[#6B5A48]">Rekord</span>
              <span className="font-display text-base">{Math.max(bestScore, score)}</span>
            </div>
            <span aria-hidden="true" className="text-[#C9BAA1]">
              ·
            </span>
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="text-xs font-medium text-[#6B5A48]">Seriya</span>
              <span className="font-display text-lg text-[#3E6B48]">{combo}x</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className="flex items-center gap-1"
              aria-label={`Qalan can: ${lives}`}
            >
              {Array.from({ length: MAX_LIVES }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`h-5 w-5 transition-transform duration-150 ${
                    idx < lives
                      ? 'fill-[#C8332B] text-[#241D17]'
                      : 'fill-[#E8DEC8] text-[#9A8B75] scale-90'
                  }`}
                  strokeWidth={2.2}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundOn ? 'Səsi bağla' : 'Səsi aç'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#241D17] bg-[#F6EFE2] text-[#241D17] hover:bg-[#EFE3CC] cursor-pointer"
            >
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Courtyard Arena */}
      <main className="relative flex-1 w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${COURTYARD_BG})` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF5EA]/70 via-[#FBF5EA]/45 to-[#241D17]/40"
        />

        <div className="relative z-10 mx-auto flex h-full max-w-[1160px] flex-col justify-between gap-6 px-4 sm:px-6 py-5 sm:py-7">
          {/* Status Strip + Timer */}
          <div className="mx-auto w-full max-w-[760px] rounded-2xl border-[3px] border-[#241D17] bg-[#FFFDF7]/95 px-4 sm:px-5 py-3 comic-shadow">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div className="flex items-center gap-2 font-medium text-[#6B5A48] tabular-nums">
                <span>Dövrə {roundNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{config.label}</span>
              </div>
              <p className="font-display text-sm sm:text-base font-bold text-[#241D17]">
                {round.feedbackText
                  ? round.feedbackText
                  : round.stage === 'WAIT_NE'
                  ? `${speaker.name} danışır — səmpişəmdir?`
                  : `${speaker.name} üçün "Uf!" de!`}
              </p>
            </div>
            <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full border-2 border-[#241D17] bg-[#EDE2CC]">
              <div
                className={`h-full origin-left transition-transform duration-75 ${
                  timerLow ? 'bg-[#C8332B]' : round.stage === 'WAIT_UF' ? 'bg-[#E07A2F]' : 'bg-[#3E6B48]'
                }`}
                style={{ transform: `scaleX(${timerPct / 100})` }}
              />
            </div>
          </div>

          {/* 4 Character Courtyard Stage */}
          <section
            aria-label="Xarakter səhnəsi"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-end"
          >
            {CHARACTERS.map((char) => {
              const props = getCharacterProps(char.id);
              return (
                <CharacterCard
                  key={char.id}
                  character={char}
                  bubbleText={props.bubbleText}
                  bubbleTone={props.bubbleTone}
                  bubbleKey={`${roundNumber}-${char.id}-${props.bubbleTone}-${props.bubbleText ?? ''}`}
                  roleLabel={props.roleLabel}
                  isHighlighted={props.isHighlighted}
                  isDimmed={props.isDimmed}
                  animation={anims[char.id] || 'none'}
                  floatingScore={floatData?.charId === char.id ? floatData.text : null}
                  floatingKey={floatData?.key || 0}
                  actionHint={props.actionHint}
                  onClick={props.onClick}
                  compact
                />
              );
            })}
          </section>

          {/* Bottom Action Dock */}
          <section className="mx-auto w-full max-w-[760px] rounded-2xl border-[3px] border-[#241D17] bg-[#FFFDF7]/95 p-3 sm:p-4 comic-shadow-lg">
            {round.stage === 'WAIT_UF' ? (
              <button
                type="button"
                onClick={handleSayUf}
                className="comic-btn w-full inline-flex items-center justify-center gap-2.5 rounded-xl border-[3px] border-[#241D17] bg-[#FCA5A5] px-6 py-4 font-display text-xl sm:text-2xl font-extrabold text-[#241D17] comic-shadow hover:bg-[#F87171] whitespace-nowrap cursor-pointer"
              >
                <span>{speaker.name}: &ldquo;Uf!&rdquo; desin</span>
                <span className="hidden sm:inline text-sm font-bold opacity-75">(U / Space)</span>
              </button>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleSayNe}
                  disabled={round.stage !== 'WAIT_NE'}
                  className="comic-btn inline-flex items-center justify-center gap-2 rounded-xl border-[3px] border-[#241D17] bg-[#FDE08D] px-5 py-3.5 font-display text-lg font-extrabold text-[#241D17] comic-shadow hover:bg-[#FCD34D] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="h-5 w-5" />
                  <span>{listener.name}: &ldquo;Nə?!&rdquo;</span>
                  <span className="hidden sm:inline text-xs font-bold opacity-70">(N)</span>
                </button>
                <button
                  type="button"
                  onClick={handlePassNormal}
                  disabled={round.stage !== 'WAIT_NE'}
                  className="comic-btn inline-flex items-center justify-center gap-2 rounded-xl border-[3px] border-[#241D17] bg-[#D6F0DC] px-5 py-3.5 font-display text-lg font-extrabold text-[#1E3B25] comic-shadow hover:bg-[#BBF7D0] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  <Check className="h-5 w-5" />
                  <span>Normal — Keç</span>
                  <span className="hidden sm:inline text-xs font-bold opacity-70">(Space)</span>
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
