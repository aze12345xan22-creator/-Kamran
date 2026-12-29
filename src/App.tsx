import { useEffect, useState } from 'react';
import {
  MessageSquareText,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHARACTERS,
  COURTYARD_BG,
  DIFFICULTY_CONFIG,
} from './game/data';
import { setSoundEnabled } from './game/sound';
import type { Difficulty, GameScreen } from './game/types';
import { GameStage } from './components/GameStage';
import { FreeStage } from './components/FreeStage';

const BEST_SCORE_KEY = 'sempisem_best_score_v1';
const SOUND_KEY = 'sempisem_sound_on_v1';

interface GameSummary {
  score: number;
  comboMax: number;
  combosCompleted: number;
  roundsCleared: number;
}

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_KEY);
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });
  const [summary, setSummary] = useState<GameSummary>({
    score: 0,
    comboMax: 0,
    combosCompleted: 0,
    roundsCleared: 0,
  });

  useEffect(() => {
    setSoundEnabled(soundOn);
    try {
      localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, [soundOn]);

  const handleToggleSound = () => {
    setSoundOn((prev) => !prev);
  };

  const handleGameOver = (stats: GameSummary) => {
    setSummary(stats);
    if (stats.score > bestScore) {
      setBestScore(stats.score);
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(stats.score));
      } catch {
        // Ignore storage errors
      }
    }
    setScreen('GAME_OVER');
  };

  if (screen === 'PLAYING') {
    return (
      <GameStage
        difficulty={difficulty}
        bestScore={bestScore}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        onBackToMenu={() => setScreen('TITLE_MENU')}
        onGameOver={handleGameOver}
      />
    );
  }

  if (screen === 'FREE_STAGE') {
    return (
      <FreeStage
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        onBackToMenu={() => setScreen('TITLE_MENU')}
      />
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F6EFE2]">
      {/* Courtyard Artwork Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${COURTYARD_BG})` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#FBF5EA]/78 via-[#FBF5EA]/62 to-[#241D17]/48"
      />

      {/* Quiet Top Control Row */}
      <div className="relative z-10 mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-5 pt-5">
        <span className="font-display text-lg font-bold tracking-tight text-[#241D17]">
          Səmpişəm? Uf!
        </span>
        <div className="flex items-center gap-4">
          {bestScore > 0 && (
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#241D17] tabular-nums">
              <Trophy className="h-4 w-4 text-[#B84A1E]" />
              <span>Rekord: {bestScore}</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundOn ? 'Səsi bağla' : 'Səsi aç'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#241D17] bg-[#FFFDF7] text-[#241D17] comic-shadow-sm hover:bg-[#EFE3CC] cursor-pointer"
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Center Content */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-80px)] max-w-[1160px] flex-col items-center justify-center px-5 py-8">
        {screen === 'GAME_OVER' ? (
          <section className="anim-stage-fade w-full max-w-[540px] rounded-3xl border-[3px] border-[#241D17] bg-[#FFFDF7] p-7 sm:p-9 text-center comic-shadow-lg space-y-6">
            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#241D17] text-balance">
                Uf, oyun bitdi!
              </h1>
              <p className="text-sm sm:text-base text-[#6B5A48]">
                {summary.score >= bestScore && summary.score > 0
                  ? 'Yeni rekord qırdın!'
                  : 'Bir daha sınayıb seriyanı artır.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 border-y-2 border-[#EDE2CC] py-5 tabular-nums">
              <div>
                <p className="text-xs font-medium text-[#6B5A48]">Xal</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#B84A1E]">
                  {summary.score}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#6B5A48]">Ən uzun seriya</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#3E6B48]">
                  {summary.comboMax}x
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#6B5A48]">Uf! sayı</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#241D17]">
                  {summary.combosCompleted}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setScreen('PLAYING')}
                className="comic-btn flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-[3px] border-[#241D17] bg-[#B84A1E] px-6 py-3.5 font-display text-lg font-bold text-[#FFFDF7] comic-shadow hover:bg-[#9E3D16] whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-5 w-5" />
                <span>Yenidən oyna</span>
              </button>
              <button
                type="button"
                onClick={() => setScreen('FREE_STAGE')}
                className="comic-btn flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-[3px] border-[#241D17] bg-[#FDE08D] px-6 py-3.5 font-display text-lg font-bold text-[#241D17] comic-shadow hover:bg-[#FCD34D] whitespace-nowrap cursor-pointer"
              >
                <MessageSquareText className="h-5 w-5" />
                <span>Sərbəst Səhnə</span>
              </button>
            </div>
          </section>
        ) : (
          <div className="anim-stage-fade grid w-full grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy & Controls */}
            <section className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="space-y-3">
                <h1 className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-[#241D17] text-balance drop-shadow-[0_3px_0_rgba(255,253,247,0.95)]">
                  Səmpişəm?{' '}
                  <span className="text-[#B84A1E]">Uf!</span>
                </h1>
                <p className="mx-auto lg:mx-0 max-w-[480px] text-base sm:text-lg font-medium leading-relaxed text-[#2F261E]">
                  Xarakterlərdən kimsə <strong>səmpişəm</strong> ilə bağlı söz deyəndə
                  digəri dərhal <strong>&ldquo;Nə?!&rdquo;</strong> deyir, səmpişəm deyən
                  adam isə <strong>&ldquo;Uf!&rdquo;</strong> deyir.
                </p>
              </div>

              {/* Difficulty Segmented Selector */}
              <div className="mx-auto lg:mx-0 inline-flex flex-col items-center lg:items-start gap-2">
                <span className="text-xs font-bold text-[#4B3E31]">Sürət seçimi</span>
                <div className="inline-flex items-center gap-1 rounded-xl border-[3px] border-[#241D17] bg-[#FFFDF7] p-1 comic-shadow-sm">
                  {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((key) => {
                    const item = DIFFICULTY_CONFIG[key];
                    const active = difficulty === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDifficulty(key)}
                        className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#241D17] text-[#FFFDF7]'
                            : 'text-[#4B3E31] hover:bg-[#F1E6D2]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Actions */}
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setScreen('PLAYING')}
                  className="comic-btn inline-flex items-center justify-center gap-2.5 rounded-2xl border-[3px] border-[#241D17] bg-[#B84A1E] px-7 py-4 font-display text-xl font-extrabold text-[#FFFDF7] comic-shadow-lg hover:bg-[#9E3D16] whitespace-nowrap cursor-pointer"
                >
                  <Play className="h-5 w-5 fill-current" />
                  <span>Oyuna Başla</span>
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('FREE_STAGE')}
                  className="comic-btn inline-flex items-center justify-center gap-2.5 rounded-2xl border-[3px] border-[#241D17] bg-[#FDE08D] px-6 py-4 font-display text-lg font-extrabold text-[#241D17] comic-shadow-lg hover:bg-[#FCD34D] whitespace-nowrap cursor-pointer"
                >
                  <MessageSquareText className="h-5 w-5" />
                  <span>Sərbəst Səhnə</span>
                </button>
              </div>

              {/* Compact 3-Step Rule Row */}
              <div className="flex flex-wrap justify-center lg:justify-start items-center gap-x-3 gap-y-1 text-sm font-bold text-[#2F261E]">
                <span>1. Səmpişəm sözü</span>
                <span aria-hidden="true" className="text-[#B84A1E]">
                  →
                </span>
                <span>2. &ldquo;Nə?!&rdquo;</span>
                <span aria-hidden="true" className="text-[#B84A1E]">
                  →
                </span>
                <span>3. &ldquo;Uf!&rdquo;</span>
              </div>
            </section>

            {/* Right Character Cast Preview */}
            <section className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4 max-w-[460px] mx-auto">
                {CHARACTERS.map((char, idx) => {
                  const previewBubble =
                    idx === 0
                      ? 'Bu gün səmpişəm!'
                      : idx === 1
                      ? 'Nə?!'
                      : idx === 2
                      ? 'Çay süzüm?'
                      : 'Uf...';
                  const bubbleClass =
                    idx === 1
                      ? 'bg-[#FDE08D]'
                      : idx === 3
                      ? 'bg-[#FCA5A5]'
                      : 'bg-[#FFFDF7]';

                  return (
                    <div
                      key={char.id}
                      className={`relative rounded-2xl border-[3px] border-[#241D17] overflow-hidden comic-shadow-lg ${char.backdropClass} ${
                        idx % 2 === 1 ? 'sm:translate-y-4' : ''
                      }`}
                    >
                      <div className="relative aspect-square w-full overflow-hidden">
                        <img
                          src={char.image}
                          alt={char.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                        <div
                          className={`absolute top-2.5 left-2.5 right-2.5 rounded-xl border-2 border-[#241D17] px-2.5 py-1 text-center font-display text-xs sm:text-sm font-extrabold text-[#241D17] comic-shadow-sm ${bubbleClass}`}
                        >
                          {previewBubble}
                        </div>
                      </div>
                      <div className="flex items-center justify-between border-t-[3px] border-[#241D17] bg-[#FFFDF7] px-3 py-2">
                        <span className="font-display text-sm sm:text-base font-bold text-[#241D17]">
                          {char.name}
                        </span>
                        <span className="text-xs font-medium text-[#6B5A48]">
                          {char.role}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
