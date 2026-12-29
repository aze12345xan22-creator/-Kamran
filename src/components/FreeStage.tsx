import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Send, Trash2, Volume2, VolumeX } from 'lucide-react';
import {
  CHARACTERS,
  CHARACTER_MAP,
  COURTYARD_BG,
  FREE_PRESETS,
  detectSempisem,
  pickRandom,
} from '../game/data';
import { playCombo, playNe, playNormalPass, playSpeak, playUf } from '../game/sound';
import type { CharacterId, HistoryItem } from '../game/types';
import { CharacterCard, type BubbleTone, type CharacterAnim } from './CharacterCard';

interface FreeStageProps {
  soundOn: boolean;
  onToggleSound: () => void;
  onBackToMenu: () => void;
}

type FreeStep = 'IDLE' | 'SPEAKING' | 'LISTENER_REPLY' | 'SPEAKER_UF';

export function FreeStage({ soundOn, onToggleSound, onBackToMenu }: FreeStageProps) {
  const [speakerId, setSpeakerId] = useState<CharacterId>('rashad');
  const [listenerId, setListenerId] = useState<CharacterId>('aygun');
  const [customText, setCustomText] = useState('Mən bu gün səmpişəm!');
  const [step, setStep] = useState<FreeStep>('IDLE');
  const [activeSentence, setActiveSentence] = useState('');
  const [activeIsSempisem, setActiveIsSempisem] = useState(true);
  const [neReply, setNeReply] = useState('');
  const [ufReply, setUfReply] = useState('');
  const [normalReply, setNormalReply] = useState('');
  const [anims, setAnims] = useState<Partial<Record<CharacterId, CharacterAnim>>>({});
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const timersRef = useRef<number[]>([]);

  const clearScheduled = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduled();
  }, [clearScheduled]);

  const triggerAnim = useCallback((charId: CharacterId, anim: CharacterAnim) => {
    setAnims((prev) => ({ ...prev, [charId]: anim }));
    const id = window.setTimeout(() => {
      setAnims((prev) => ({ ...prev, [charId]: 'none' }));
    }, 460);
    timersRef.current.push(id);
  }, []);

  const handleSelectCharacter = (charId: CharacterId) => {
    if (step !== 'IDLE') return;
    if (charId === speakerId) return;
    if (charId === listenerId) {
      // Swap speaker and listener cleanly
      setListenerId(speakerId);
      setSpeakerId(charId);
      return;
    }
    setListenerId(charId);
  };

  const runDialogue = (sentenceInput: string) => {
    const trimmed = sentenceInput.trim();
    if (!trimmed) return;
    clearScheduled();

    const speaker = CHARACTER_MAP[speakerId];
    const listener = CHARACTER_MAP[listenerId];
    const isSempis = detectSempisem(trimmed);
    const chosenNe = pickRandom(listener.neLines);
    const chosenUf = pickRandom(speaker.ufLines);
    const chosenNormal = pickRandom(listener.normalReplies);

    setActiveSentence(trimmed);
    setActiveIsSempisem(isSempis);
    setNeReply(chosenNe);
    setUfReply(chosenUf);
    setNormalReply(chosenNormal);
    setStep('SPEAKING');
    playSpeak();

    const t1 = window.setTimeout(() => {
      setStep('LISTENER_REPLY');
      if (isSempis) {
        playNe();
        triggerAnim(listener.id, 'jump');
      } else {
        playNormalPass();
        setHistory((prev) => [
          {
            id: Date.now(),
            speakerId: speaker.id,
            listenerId: listener.id,
            sentence: trimmed,
            isSempisem: false,
            normalReply: chosenNormal,
            outcome: 'normal',
          },
          ...prev.slice(0, 11),
        ]);
      }
    }, 850);
    timersRef.current.push(t1);

    if (isSempis) {
      const t2 = window.setTimeout(() => {
        setStep('SPEAKER_UF');
        playUf();
        triggerAnim(speaker.id, 'uf');
        setHistory((prev) => [
          {
            id: Date.now(),
            speakerId: speaker.id,
            listenerId: listener.id,
            sentence: trimmed,
            isSempisem: true,
            neReply: chosenNe,
            ufReply: chosenUf,
            outcome: 'combo',
          },
          ...prev.slice(0, 11),
        ]);
      }, 1750);
      timersRef.current.push(t2);

      const t3 = window.setTimeout(() => {
        playCombo();
        setStep('IDLE');
      }, 3150);
      timersRef.current.push(t3);
    } else {
      const t2 = window.setTimeout(() => {
        setStep('IDLE');
      }, 2200);
      timersRef.current.push(t2);
    }
  };

  const speaker = CHARACTER_MAP[speakerId];
  const listener = CHARACTER_MAP[listenerId];
  const isCustomSempis = detectSempisem(customText);

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#F6EFE2]">
      {/* Header */}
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

          <h1 className="font-display text-lg sm:text-xl font-bold text-[#241D17] whitespace-nowrap">
            Sərbəst Səhnə
          </h1>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundOn ? 'Səsi bağla' : 'Səsi aç'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#241D17] bg-[#F6EFE2] text-[#241D17] hover:bg-[#EFE3CC] cursor-pointer"
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative flex-1 w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${COURTYARD_BG})` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FBF5EA]/75 via-[#FBF5EA]/55 to-[#241D17]/38"
        />

        <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 py-5 sm:py-7 space-y-6">
          {/* Instruction Line */}
          <div className="mx-auto max-w-[780px] rounded-2xl border-[3px] border-[#241D17] bg-[#FFFDF7]/95 px-5 py-3 text-center comic-shadow">
            <p className="font-display text-sm sm:text-base font-bold text-[#241D17]">
              İstədiyin sözü yaz və ya seç —{' '}
              <span className="text-[#B84A1E]">səmpişəm</span> varsa{' '}
              <span className="underline decoration-[#D97706] decoration-2">
                {listener.name} &ldquo;Nə?!&rdquo;
              </span>{' '}
              deyəcək,{' '}
              <span className="underline decoration-[#C8332B] decoration-2">
                {speaker.name} isə &ldquo;Uf!&rdquo;
              </span>
              .
            </p>
          </div>

          {/* 4 Character Stage */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-end">
            {CHARACTERS.map((char) => {
              const isSp = char.id === speakerId;
              const isLi = char.id === listenerId;

              let bubbleText: string | null = null;
              let bubbleTone: BubbleTone = 'speech';

              if (isSp && step === 'SPEAKING') {
                bubbleText = activeSentence;
                bubbleTone = 'speech';
              } else if (isSp && step === 'LISTENER_REPLY') {
                bubbleText = activeSentence;
                bubbleTone = 'speech';
              } else if (isSp && step === 'SPEAKER_UF') {
                bubbleText = ufReply;
                bubbleTone = 'uf';
              } else if (isLi && (step === 'LISTENER_REPLY' || step === 'SPEAKER_UF')) {
                bubbleText = activeIsSempisem ? neReply : normalReply;
                bubbleTone = activeIsSempisem ? 'ne' : 'normal';
              } else if (isSp && step === 'IDLE' && activeSentence) {
                bubbleText = activeIsSempisem ? ufReply : activeSentence;
                bubbleTone = activeIsSempisem ? 'uf' : 'speech';
              } else if (isLi && step === 'IDLE' && activeSentence) {
                bubbleText = activeIsSempisem ? neReply : normalReply;
                bubbleTone = activeIsSempisem ? 'ne' : 'normal';
              }

              return (
                <CharacterCard
                  key={char.id}
                  character={char}
                  bubbleText={bubbleText}
                  bubbleTone={bubbleTone}
                  bubbleKey={`${char.id}-${bubbleTone}-${bubbleText ?? ''}`}
                  roleLabel={isSp ? 'Deyən' : isLi ? 'Dinləyən' : char.role}
                  isHighlighted={isSp || isLi}
                  isDimmed={!isSp && !isLi}
                  animation={anims[char.id] || 'none'}
                  onClick={() => handleSelectCharacter(char.id)}
                  compact
                />
              );
            })}
          </section>

          {/* Controls + History */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Composer Panel */}
            <section className="lg:col-span-7 rounded-2xl border-[3px] border-[#241D17] bg-[#FFFDF7]/95 p-4 sm:p-5 comic-shadow-lg space-y-4">
              {/* Role selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#6B5A48] mb-1.5">
                    Kim desin? (Deyən)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CHARACTERS.map((char) => (
                      <button
                        key={char.id}
                        type="button"
                        disabled={step !== 'IDLE'}
                        onClick={() => {
                          setSpeakerId(char.id);
                          if (char.id === listenerId) {
                            setListenerId(speakerId);
                          }
                        }}
                        className={`rounded-lg border-2 px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          speakerId === char.id
                            ? 'border-[#241D17] bg-[#FCA5A5] text-[#241D17]'
                            : 'border-[#D7CBB4] bg-[#F6EFE2] text-[#4B3E31] hover:border-[#241D17]'
                        }`}
                      >
                        {char.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6B5A48] mb-1.5">
                    Kimə desin? (Dinləyən)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CHARACTERS.map((char) => (
                      <button
                        key={char.id}
                        type="button"
                        disabled={step !== 'IDLE'}
                        onClick={() => {
                          if (char.id === speakerId) {
                            setSpeakerId(listenerId);
                            setListenerId(char.id);
                          } else {
                            setListenerId(char.id);
                          }
                        }}
                        className={`rounded-lg border-2 px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          listenerId === char.id
                            ? 'border-[#241D17] bg-[#FDE08D] text-[#241D17]'
                            : 'border-[#D7CBB4] bg-[#F6EFE2] text-[#4B3E31] hover:border-[#241D17]'
                        }`}
                      >
                        {char.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Input form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runDialogue(customText);
                }}
                className="space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#6B5A48]">
                  <label htmlFor="custom-sentence">Cümləni yaz</label>
                  <span>
                    {customText.trim()
                      ? isCustomSempis
                        ? 'Reaksiya: Nə?! → Uf!'
                        : 'Reaksiya: Adi cavab'
                      : ''}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="custom-sentence"
                    type="text"
                    maxLength={85}
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="Məsələn: Mən bu gün səmpişəm!"
                    className="flex-1 rounded-xl border-[3px] border-[#241D17] bg-white px-3.5 py-2.5 text-sm sm:text-base font-medium text-[#241D17] placeholder:text-[#9A8B75] focus:outline-none focus:ring-4 focus:ring-[#B84A1E]/30"
                  />
                  <button
                    type="submit"
                    disabled={step !== 'IDLE' || !customText.trim()}
                    className="comic-btn inline-flex items-center justify-center gap-2 rounded-xl border-[3px] border-[#241D17] bg-[#B84A1E] px-5 py-2.5 font-display text-base font-bold text-[#FFFDF7] comic-shadow hover:bg-[#9E3D16] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>De!</span>
                  </button>
                </div>
              </form>

              {/* Preset sentences */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#6B5A48]">Hazır cümlələr</p>
                <div className="flex flex-wrap gap-2">
                  {FREE_PRESETS.map((preset) => (
                    <button
                      key={preset.text}
                      type="button"
                      disabled={step !== 'IDLE'}
                      onClick={() => {
                        setCustomText(preset.text);
                        runDialogue(preset.text);
                      }}
                      className={`rounded-xl border-2 px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                        preset.isSempisem
                          ? 'border-[#241D17] bg-[#FDE8C8] text-[#241D17] hover:bg-[#FBD69D]'
                          : 'border-[#8EA892] bg-[#E8F4EB] text-[#1E3B25] hover:bg-[#D2EBD8]'
                      }`}
                    >
                      {preset.text}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* History Log */}
            <aside className="lg:col-span-5 rounded-2xl border-[3px] border-[#241D17] bg-[#FFFDF7]/95 p-4 sm:p-5 comic-shadow-lg">
              <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[#EDE2CC]">
                <h2 className="font-display text-base font-bold text-[#241D17]">
                  Söhbət Tarixçəsi
                </h2>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B5A48] hover:text-[#C8332B] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Təmizlə</span>
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#6B5A48]">
                  Hələ heç nə deyilməyib. Bir cümlə yaz və &ldquo;De!&rdquo; düyməsini sıx.
                </p>
              ) : (
                <ul className="mt-3 max-h-[280px] space-y-2.5 overflow-y-auto pr-1">
                  {history.map((item) => {
                    const sp = CHARACTER_MAP[item.speakerId];
                    const li = CHARACTER_MAP[item.listenerId];
                    return (
                      <li
                        key={item.id}
                        className="rounded-xl border-2 border-[#E2D6BE] bg-[#FAF4E8] px-3 py-2 text-xs sm:text-sm space-y-1"
                      >
                        <p className="text-[#241D17]">
                          <strong className="font-bold">{sp.name}:</strong> {item.sentence}
                        </p>
                        {item.isSempisem ? (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#5D4C3B]">
                            <span>
                              <strong className="text-[#9A5B00]">{li.name}:</strong>{' '}
                              {item.neReply}
                            </span>
                            <span aria-hidden="true">→</span>
                            <span>
                              <strong className="text-[#B32E27]">{sp.name}:</strong>{' '}
                              {item.ufReply}
                            </span>
                          </div>
                        ) : (
                          <p className="text-[#2F5A38]">
                            <strong>{li.name}:</strong> {item.normalReply}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
