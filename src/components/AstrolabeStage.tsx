import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Zap, RotateCcw, Gift, Trophy, PackageOpen, Maximize2, Minimize2, X } from 'lucide-react';
import {
  Participant,
  LanguageMode,
  StageDrawRecord,
  GiftChainLink,
  ORGANIZATIONS,
  generateProphecy,
} from '../utils/fateEngine';
import { DreamBackdrop } from './DreamBackdrop';
import { DreamCharacter, DREAM_CAST, DREAM_NAMES } from './DreamCharacters';
import { celestialAudio, DRUM_ROLL_HIT_MS } from '../utils/audio';
import { useWheelFling } from '../utils/useWheelFling';

interface AstrolabeStageProps {
  participants: Participant[];
  giftChain: GiftChainLink[];
  lang: LanguageMode;
  onDrawComplete: (record: StageDrawRecord) => void;
  onRemoveParticipant: (id: string) => void;
  onTriggerBurst: () => void;
}

const COMIC_BURST = Array.from({ length: 32 }, (_, i) => {
  const radius = i % 2 ? 96 : 128;
  const angle = (i / 32) * Math.PI * 2;
  return `${(200 + Math.cos(angle) * radius).toFixed(1)},${(200 + Math.sin(angle) * radius).toFixed(1)}`;
}).join(' ');

export const AstrolabeStage: React.FC<AstrolabeStageProps> = ({
  participants,
  giftChain,
  lang,
  onDrawComplete,
  onRemoveParticipant,
  onTriggerBurst,
}) => {
  const [giftName, setGiftName] = useState('');
  const [removeAfterDraw, setRemoveAfterDraw] = useState(true);
  const [isSpinning, setIsSpinning] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number | null>(null);
  const [latestResult, setLatestResult] = useState<StageDrawRecord | null>(null);
  const [castIdx, setCastIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { wheelRef, wheelHandlers } = useWheelFling(isSpinning);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (latestResult) {
          setLatestResult(null);
          setHighlightedIdx(null);
        } else if (isFullscreen) {
          setIsFullscreen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, latestResult]);

  const toggleFullscreen = () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    if (next) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  useEffect(() => {
    void celestialAudio.preloadDrumRoll();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      celestialAudio.stopDrumRoll();
    };
  }, []);

  const startDraw = () => {
    if (participants.length === 0 || isSpinning) return;

    setLatestResult(null);
    setIsSpinning(true);

    const winnerIdx = Math.floor(Math.random() * participants.length);
    const totalSteps = 22 + Math.floor(Math.random() * 10);
    const castStart = Math.floor(Math.random() * DREAM_CAST.length);
    let currentStep = 0;

    // Slowing rhythm, scaled so the reveal lands exactly on the drum roll's victory hit
    const elapsedAt: number[] = [];
    let total = 0;
    for (let step = 1; step <= totalSteps; step++) {
      total += 55 + Math.pow(step / totalSteps, 2.4) * 290;
      elapsedAt.push(total);
    }
    const timeScale = DRUM_ROLL_HIT_MS / total;
    const startedAt = performance.now();
    celestialAudio.playDrumRoll();

    const tick = () => {
      const idx = (currentStep + winnerIdx) % participants.length;
      setHighlightedIdx(idx);
      setCastIdx((castStart + currentStep) % DREAM_CAST.length);
      celestialAudio.playTick(currentStep);
      currentStep++;

      if (currentStep <= totalSteps) {
        const dueAt = startedAt + elapsedAt[currentStep - 1] * timeScale;
        timerRef.current = window.setTimeout(tick, Math.max(0, dueAt - performance.now()));
      } else {
        setHighlightedIdx(winnerIdx);
        setIsSpinning(false);
        const winner = participants[winnerIdx];
        const prophecy = generateProphecy(`${winner.name}:${giftName}:${Date.now()}`);
        const record: StageDrawRecord = {
          id: `draw-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString('th-TH', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          winner,
          giftName: giftName.trim() || undefined,
          prophecy,
        };

        // The recording carries its own fanfare; the synth chord only fills in without it
        if (!celestialAudio.isDrumRollPlaying()) celestialAudio.playGrandReveal();
        onTriggerBurst();
        setLatestResult(record);
        onDrawComplete(record);

        if (removeAfterDraw) {
          setTimeout(() => {
            onRemoveParticipant(winner.id);
          }, 450);
        }
      }
    };

    tick();
  };

  const t = {
    th: {
      badge: 'Year-End Party • Live Draw',
      title: 'วงล้อสุ่มของขวัญคาแรคเตอร์ในฝัน',
      subtitle:
        'G Village × Security Pitch × Liberty Box — หมุนปุ๊บ ลุ้นปั๊บ รับของขวัญสุดเซอร์ไพรส์!',
      giftPlaceholder: 'ระบุชื่อของขวัญรอบนี้ (เว้นว่างได้)',
      removeLabel: 'นำผู้ได้รับรางวัลออกจากวงล้ออัตโนมัติ',
      spinBtn: isSpinning ? 'กำลังแปลงร่าง...' : 'แปลงร่าง!',
      empty: 'กรุณาเพิ่มรายชื่อผู้ร่วมงานอย่างน้อย 1 คนในแผงด้านซ้าย',
      revelation: (name: string) => `แปลงร่างเป็น${name}!`,
      resonance: 'ดัชนีความปัง',
      giftTag: 'ของขวัญประจำรอบ',
      receivesFrom: 'ได้ของจาก',
      firstDrawn: 'คนแรกที่ได้ออกมากดจับฉลาก! กดครั้งถัดไปเพื่อดูว่าได้ของจากใคร',
      firstPressHint: 'กดครั้งแรก: หาคนแรกที่จะออกมากดจับฉลาก',
      nextPressHint: (name: string) => `ตาของ ${name} ออกมากด: สุ่มเจอใคร ได้ของจากคนนั้น`,
      orgLabel: 'สังกัด',
      drawAgain: 'ปิดการ์ดและเตรียมสุ่มรอบถัดไป',
      fullscreenEnter: 'ขยายเต็มจอ',
      fullscreenExit: 'ย่อกลับปกติ (Esc)',
    },
    en: {
      badge: 'Year-End Party • Live Draw',
      title: 'Dream Character Gift Wheel',
      subtitle:
        'G Village × Security Pitch × Liberty Box — Spin to spotlight tonight’s lucky winner!',
      giftPlaceholder: 'Optional gift or prize title for this round...',
      removeLabel: 'Remove winner from wheel automatically',
      spinBtn: isSpinning ? 'Transforming...' : 'Transform!',
      empty: 'Add at least 1 participant on the left panel to begin.',
      revelation: (name: string) => `Transformed into: ${name}!`,
      resonance: 'Cheer Score',
      giftTag: 'Prize for This Round',
      receivesFrom: 'gets the gift from',
      firstDrawn: 'First up to come and draw! The next spin shows whose gift they get',
      firstPressHint: 'First spin: picks who comes up to draw first',
      nextPressHint: (name: string) => `${name}’s turn to spin: they get the gift of whoever comes up`,
      orgLabel: 'Organization',
      drawAgain: 'Dismiss & Prepare Next Round',
      fullscreenEnter: 'Fullscreen Wheel',
      fullscreenExit: 'Exit Fullscreen (Esc)',
    },
  }[lang];

  const lastLink = giftChain[giftChain.length - 1];
  const pressHint = !lastLink ? t.firstPressHint : t.nextPressHint(lastLink.record.winner.name);

  const stageContent = (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 isolate z-50 flex flex-col items-center [justify-content:safe_center] gap-6 overflow-y-auto bg-[#24104F] p-4 sm:p-8'
          : 'relative flex flex-col items-center gap-6'
      }
    >
      {isFullscreen && <DreamBackdrop className="-z-10" withCast />}

      {/* Top Bar: Badge + Fullscreen Toggle */}
      <div className={`flex w-full items-center justify-between gap-3 ${isFullscreen ? 'max-w-4xl' : ''}`}>
        <div className="w-24 hidden sm:block" />
        <div className="inline-flex items-center gap-2 rounded-full border border-[#FFC83D]/35 bg-[#1B1464]/60 px-3.5 py-1 text-xs tracking-widest text-[#FFC83D] uppercase">
          <PackageOpen className="h-3.5 w-3.5" />
          <span>{t.badge}</span>
        </div>
        <button
          onClick={toggleFullscreen}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFC83D]/35 bg-[#1B1464]/80 px-3 py-1.5 text-xs font-medium text-[#FFF6D6] transition hover:border-[#FFC83D] hover:bg-[#1B1464]"
          title={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="h-3.5 w-3.5 text-[#FFC83D]" />
              <span>{t.fullscreenExit}</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5 text-[#FFC83D]" />
              <span>{t.fullscreenEnter}</span>
            </>
          )}
        </button>
      </div>

      {/* Header */}
      <div className="text-center">
        <h2 className="font-ceremonial block text-2xl font-semibold text-balance text-gold-gradient sm:text-3xl">
          {t.title}
        </h2>
        <p className="mt-1 text-sm text-[#CFCBD8]">{t.subtitle}</p>
      </div>

      {/* Controls Bar */}
      <div className="glass-observatory-subtle flex w-full max-w-xl flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Gift className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#FFC83D]/80" />
          <input
            type="text"
            value={giftName}
            onChange={(e) => setGiftName(e.target.value)}
            placeholder={t.giftPlaceholder}
            disabled={isSpinning}
            className="w-full rounded-xl border border-[#FFC83D]/25 bg-[#0B091D]/80 py-2.5 pr-3 pl-10 text-sm text-[#FAF6F0] placeholder-[#7E7896] focus:border-[#FFC83D]/70 focus:outline-none"
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-[#DFDAE8] select-none whitespace-nowrap">
          <input
            type="checkbox"
            checked={removeAfterDraw}
            onChange={(e) => setRemoveAfterDraw(e.target.checked)}
            className="h-4 w-4 accent-[#FFC83D]"
          />
          <span>{t.removeLabel}</span>
        </label>
      </div>

      {participants.length > 0 && !lastLink?.closesLoop && (
        <p className="rounded-full border border-[#FFC83D]/50 bg-[#1B0F44]/85 px-4 py-2 text-center text-sm font-medium text-balance text-[#FFE699]">
          {pressHint}
        </p>
      )}

      {/* Tri-Unity Wheel Centerpiece */}
      <div
        ref={wheelRef}
        {...wheelHandlers}
        className={`dream-wheel relative flex items-center justify-center rounded-full transition-all ${
          isSpinning ? '' : 'is-grabbable'
        } ${
          isFullscreen
            ? 'aspect-square w-full max-w-[420px] shrink-0 sm:w-[clamp(300px,calc(100vh-385px),540px)] sm:max-w-none'
            : 'aspect-square w-full max-w-[370px] shrink-0 sm:w-[440px] sm:max-w-none'
        }`}
      >
        {/* Multi-Org Spotlight Glow */}
        <div
          className={`pointer-events-none absolute inset-6 rounded-full bg-radial from-[#FFC83D]/20 via-[#1B1464]/45 to-transparent blur-2xl transition-all duration-700 ${
            isSpinning ? 'scale-110 opacity-100' : 'animate-pulse-aurora'
          }`}
        />

        {/* Outer G Village Festival Color Ring */}
        <svg
          viewBox="0 0 400 400"
          className={`wheel-turn pointer-events-none absolute inset-0 h-full w-full ${
            isSpinning ? 'animate-spin-fast' : 'animate-spin-slow'
          }`}
        >
          <circle
            cx="200"
            cy="200"
            r="190"
            fill="none"
            stroke="rgba(255, 200, 61, 0.35)"
            strokeWidth="2"
          />
          <circle
            cx="200"
            cy="200"
            r="176"
            fill="none"
            stroke="rgba(43, 196, 243, 0.25)"
            strokeWidth="6"
            strokeDasharray="18 18"
          />
          {Array.from({ length: 18 }).map((_, i) => {
            const deg = i * 20;
            const palette = ['#FFC83D', '#FF4D5A', '#2BC4F3', '#A8E038', '#6E7BFF', '#D4B08C'];
            return (
              <circle
                key={i}
                cx="200"
                cy="12"
                r="3.2"
                fill={palette[i % palette.length]}
                transform={`rotate(${deg} 200 200)`}
              />
            );
          })}
        </svg>

        {/* Comic Burst Behind the Button */}
        <svg
          viewBox="0 0 400 400"
          className={`wheel-turn-reverse pointer-events-none absolute inset-0 h-full w-full ${
            isSpinning ? 'animate-spin-reverse-fast' : 'animate-spin-reverse-slow'
          }`}
        >
          <polygon
            points={COMIC_BURST}
            fill="rgba(255, 77, 90, 0.3)"
            stroke="#FFC83D"
            strokeOpacity="0.6"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>

        {/* Orbiting Guest Badges Synced with Wheel */}
        <div
          className={`wheel-turn pointer-events-none absolute inset-0 ${
            isSpinning ? 'animate-spin-fast' : 'animate-spin-slow'
          }`}
        >
          {participants.map((p, idx) => {
            const angle = (idx / Math.max(participants.length, 1)) * Math.PI * 2 - Math.PI / 2;
            const radiusPct = 39;
            const left = 50 + Math.cos(angle) * radiusPct;
            const top = 50 + Math.sin(angle) * radiusPct;
            const isActive = highlightedIdx === idx;
            const orgMeta = ORGANIZATIONS[p.org];

            return (
              <div
                key={p.id}
                style={{ left: `${left}%`, top: `${top}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ${
                  isActive ? 'z-20 scale-125' : 'z-10 scale-100'
                }`}
              >
                <div
                  className={`wheel-turn-reverse flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap backdrop-blur-md transition-colors ${
                    isSpinning ? 'animate-counter-spin-fast' : 'animate-counter-spin-slow'
                  } ${
                    isActive
                      ? 'border-white bg-gradient-to-r from-[#FFC83D] to-[#FFE699] text-[#0B091D] shadow-[0_0_26px_rgba(255,200,61,0.95)]'
                      : 'border-white/20 bg-[#141038]/90 text-[#FAF6F0]'
                  }`}
                >
                  <img
                    src={orgMeta.logo}
                    alt={orgMeta.name}
                    className="h-4 w-4 rounded-full object-cover"
                  />
                  <span>{p.name}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Central Trigger Button */}
        <button
          onClick={startDraw}
          disabled={participants.length === 0 || isSpinning}
          className={`shimmer-btn group relative z-30 flex h-32 w-32 flex-col items-center justify-center rounded-full border-2 border-[#FFC83D] bg-gradient-to-b from-[#1B1464] via-[#120D45] to-[#0B091D] text-center shadow-[0_0_40px_rgba(110,123,255,0.4)] transition-all hover:scale-105 hover:border-white hover:shadow-[0_0_60px_rgba(255,200,61,0.6)] disabled:cursor-not-allowed ${
            isSpinning ? 'dream-charge' : 'disabled:opacity-45'
          }`}
        >
          {isSpinning ? (
            <DreamCharacter
              key={castIdx}
              id={DREAM_CAST[castIdx]}
              className="dream-swap mb-0.5 h-20"
            />
          ) : (
            <Zap className="mb-1 h-7 w-7 fill-[#FFC83D] text-[#FFC83D] transition-transform duration-500 group-hover:scale-110" />
          )}
          <span
            className={`font-ceremonial px-2 leading-tight font-semibold text-white ${
              isSpinning ? 'text-[10px]' : 'text-lg'
            }`}
          >
            {t.spinBtn}
          </span>
        </button>
      </div>

      {participants.length === 0 && (
        <p className="rounded-xl border border-[#FFC83D]/25 bg-[#FFC83D]/10 px-4 py-2.5 text-center text-sm text-[#FFC83D]">
          {t.empty}
        </p>
      )}
    </div>
  );

  // The new name settles whose gift the previous person gets, and the final
  // draw also settles the last person's own gift (from the first person).
  const drawnPos = latestResult
    ? giftChain.findIndex((l) => l.record.id === latestResult.id)
    : -1;
  const settledLinks =
    drawnPos < 0
      ? []
      : giftChain.slice(Math.max(0, drawnPos - 1), drawnPos + 1).filter((l) => l.receivesFrom);

  const winnerPopup =
    latestResult && typeof document !== 'undefined'
      ? createPortal(
          <div
            onClick={() => {
              setLatestResult(null);
              setHighlightedIdx(null);
            }}
            className="fixed inset-0 z-[55] flex overflow-y-auto bg-[#1A0B3C]/85 p-4 backdrop-blur-md"
          >
            <div
              className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden"
              aria-hidden="true"
            >
              <div className="dream-reveal-rays aspect-square w-[250vmax] shrink-0" />
            </div>
            <div className="dream-reveal-flash pointer-events-none fixed inset-0" aria-hidden="true" />

            <div key={latestResult.id} className="relative m-auto w-full max-w-lg">
              <div
                className="pointer-events-none relative mx-auto -mb-1 h-28 w-52 sm:h-36"
                aria-hidden="true"
              >
                <svg
                  viewBox="60 60 280 280"
                  className="dream-reveal-burst absolute top-1/2 left-1/2 -mt-28 -ml-28 h-56 w-56"
                >
                  <polygon
                    points={COMIC_BURST}
                    fill="#FF4D5A"
                    stroke="#FFC83D"
                    strokeWidth="7"
                    strokeLinejoin="round"
                  />
                </svg>
                <DreamCharacter
                  id={DREAM_CAST[castIdx]}
                  className="dream-reveal-jump absolute inset-x-0 bottom-0 mx-auto h-full"
                />
              </div>
              <div
                onClick={(e) => e.stopPropagation()}
                className="glass-observatory dream-reveal-card relative w-full rounded-3xl p-6 text-center shadow-[0_0_80px_rgba(255,200,61,0.35)] sm:p-8"
              >
                <button
                  onClick={() => {
                    setLatestResult(null);
                    setHighlightedIdx(null);
                  }}
                  aria-label="Close popup"
                  className="absolute top-4 right-4 rounded-full border border-white/15 bg-white/5 p-1.5 text-[#CFCBD8] transition hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC83D]/35 bg-[#1B1464]/70 px-3.5 py-1 text-xs font-medium tracking-wider text-[#FFE699] uppercase">
                  <Trophy className="h-3.5 w-3.5 text-[#FFC83D]" />
                  <span>{t.revelation(DREAM_NAMES[DREAM_CAST[castIdx]][lang])}</span>
                </div>

                <div className="mt-5 flex items-center justify-center gap-3.5">
                  <img
                    src={ORGANIZATIONS[latestResult.winner.org].logo}
                    alt={latestResult.winner.constellation}
                    className="h-14 w-14 rounded-2xl border border-white/25 object-cover shadow-lg"
                  />
                  <div className="text-left">
                    <h3 className="font-ceremonial text-3xl font-bold text-gold-gradient sm:text-4xl">
                      {latestResult.winner.name}
                    </h3>
                    <p className="text-xs tracking-wider text-[#C7CEFF] uppercase">
                      {t.orgLabel}: {latestResult.winner.constellation} • {t.resonance}{' '}
                      {latestResult.prophecy.resonance}%
                    </p>
                  </div>
                </div>

                {drawnPos >= 0 && (
                  <div className="mt-5 space-y-1.5 rounded-2xl border border-[#2BC4F3]/35 bg-[#2BC4F3]/10 px-4 py-3 text-base text-[#E2DFEB]">
                    {settledLinks.length > 0 ? (
                      settledLinks.map((l) => (
                        <p key={l.record.id}>
                          <strong className="text-white">{l.record.winner.name}</strong>{' '}
                          {t.receivesFrom}{' '}
                          <strong className="text-[#2BC4F3]">{l.receivesFrom?.name}</strong>
                        </p>
                      ))
                    ) : (
                      <p className="text-sm">{t.firstDrawn}</p>
                    )}
                  </div>
                )}

                {latestResult.giftName && (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#D4B08C]/40 bg-[#8E735B]/25 px-4 py-2 text-sm text-[#FFF6D6]">
                    <Gift className="h-4 w-4 text-[#FFC83D]" />
                    <span>
                      {t.giftTag}: <strong>{latestResult.giftName}</strong>
                    </span>
                  </div>
                )}

                <div className="mt-5 rounded-2xl border border-white/10 bg-[#0B091D]/75 p-4">
                  <p className="font-ceremonial text-sm font-medium text-[#FFC83D]">
                    {lang === 'th' ? latestResult.prophecy.archetypeTh : latestResult.prophecy.archetypeEn}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#E2DFEB]">
                    “{lang === 'th' ? latestResult.prophecy.prophecyTh : latestResult.prophecy.prophecyEn}”
                  </p>
                </div>

                <button
                  onClick={() => {
                    setLatestResult(null);
                    setHighlightedIdx(null);
                  }}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#FFC83D]/45 bg-[#FFC83D]/20 px-6 py-2.5 text-xs font-semibold text-[#FFF6D6] transition hover:bg-[#FFC83D]/30"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.drawAgain}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  if (isFullscreen && typeof document !== 'undefined') {
    return (
      <>
        {createPortal(stageContent, document.body)}
        {winnerPopup}
      </>
    );
  }

  return (
    <>
      {stageContent}
      {winnerPopup}
    </>
  );
};
