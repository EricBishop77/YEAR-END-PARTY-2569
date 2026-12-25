import React, { useState } from 'react';
import { Sparkles, ArrowLeft, Gift, PackageOpen } from 'lucide-react';
import { SecretSealPayload, LanguageMode } from '../utils/fateEngine';
import { DreamLineup } from './DreamCharacters';
import { celestialAudio } from '../utils/audio';

interface SecretSealViewProps {
  seal: SecretSealPayload;
  lang: LanguageMode;
  onExitToMain: () => void;
  onTriggerBurst: () => void;
}

export const SecretSealView: React.FC<SecretSealViewProps> = ({
  seal,
  lang,
  onExitToMain,
  onTriggerBurst,
}) => {
  const [broken, setBroken] = useState(false);

  const handleBreakSeal = () => {
    if (broken) return;
    setBroken(true);
    celestialAudio.playSealBreak();
    onTriggerBurst();
  };

  const t = {
    th: {
      greeting: 'กล่องของขวัญลับเฉพาะคุณ',
      to: 'สำหรับคุณ',
      tapToBreak: 'แตะเพื่อเปิดกล่อง Liberty Box',
      secretHint: 'เปิดดูคนเดียวเพื่อเก็บความเซอร์ไพรส์ไว้ในงานเลี้ยงนะ!',
      destinedFor: 'คุณได้รับหน้าที่มอบของขวัญสุดพิเศษให้แก่',
      resonance: 'ดัชนีความปัง',
      createOwn: 'กลับไปหน้าหลักระบบจับฉลาก',
    },
    en: {
      greeting: 'Your Private Liberty Box',
      to: 'Addressed to',
      tapToBreak: 'Tap to Unbox Your Match',
      secretHint: 'Open in private to keep the party surprise alive!',
      destinedFor: 'You have been matched to bestow a special gift upon',
      resonance: 'Cheer Score',
      createOwn: 'Return to Tri-Unity Gift Draw',
    },
  }[lang];

  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <DreamLineup compact className="w-full max-w-lg" />
      <div className="glass-observatory w-full max-w-lg rounded-3xl p-7 text-center sm:p-9">
        {/* 3 Org Logos Crest */}
        <div className="mb-4 flex items-center justify-center gap-3">
          <img
            src="/logos/g-village.png"
            alt="G Village"
            className="h-9 w-9 rounded-xl border border-white/20 bg-white/90 object-contain p-0.5"
          />
          <img
            src="/logos/wolf-crest.jpg"
            alt="Security Pitch"
            className="h-9 w-9 rounded-xl border border-white/20 object-cover"
          />
          <img
            src="/logos/liberty-box.jpg"
            alt="Liberty Box"
            className="h-9 w-9 rounded-xl border border-white/20 object-cover"
          />
        </div>

        <p className="mb-3 text-xs tracking-[0.2em] text-balance text-[#FFC83D] uppercase">{seal.ev}</p>
        <h1 className="font-ceremonial text-2xl font-bold text-gold-gradient sm:text-3xl">
          {t.greeting}
        </h1>

        <div className="mt-4 rounded-2xl border border-white/10 bg-[#0B091D]/70 px-4 py-3">
          <span className="text-xs text-[#7E7896]">{t.to}</span>
          <p className="font-ceremonial text-xl font-semibold text-[#FFF6D6]">
            {seal.g}{' '}
            <span className="text-xs font-normal text-[#2BC4F3]">({seal.gc})</span>
          </p>
        </div>

        {!broken ? (
          <div className="my-8 flex flex-col items-center">
            <button
              onClick={handleBreakSeal}
              className="group relative flex h-40 w-40 flex-col items-center justify-center rounded-3xl border-2 border-[#D4B08C] bg-gradient-to-br from-[#8E735B] via-[#664F3C] to-[#3B2C20] shadow-[0_0_50px_rgba(212,176,140,0.35)] transition-all duration-300 hover:scale-105 hover:border-[#FFC83D] hover:shadow-[0_0_75px_rgba(255,200,61,0.55)]"
            >
              <div className="absolute inset-2 rounded-2xl border border-white/25" />
              <PackageOpen className="mb-2 h-9 w-9 text-white transition-transform duration-500 group-hover:scale-110" />
              <span className="font-ceremonial px-4 text-xs leading-snug font-semibold text-[#FFF6D6]">
                {t.tapToBreak}
              </span>
            </button>
            <p className="mt-5 text-xs text-[#B5B0C4]">{t.secretHint}</p>
          </div>
        ) : (
          <div className="animate-float-gentle my-6 flex flex-col items-center">
            <p className="text-xs text-[#CFCBD8]">{t.destinedFor}</p>
            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-[#FFC83D]/45 bg-[#1B1464]/50 px-6 py-4 shadow-[0_0_30px_rgba(255,200,61,0.22)]">
              <Gift className="h-6 w-6 text-[#FFC83D]" />
              <span className="font-ceremonial text-3xl font-bold text-white">
                {seal.r}
              </span>
            </div>
            <p className="mt-2 text-xs tracking-widest text-[#2BC4F3] uppercase">
              {seal.rc} • {t.resonance} {seal.res}%
            </p>

            <div className="mt-5 w-full rounded-2xl border border-[#D4B08C]/30 bg-[#0B091D]/75 p-4">
              <p className="font-ceremonial text-sm font-semibold text-[#FFC83D]">
                <Sparkles className="mr-1 inline h-3.5 w-3.5" />
                {lang === 'th' ? seal.at : seal.ae}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#E2DFEB]">
                “{lang === 'th' ? seal.pt : seal.pe}”
              </p>
            </div>
          </div>
        )}

        <button
          onClick={onExitToMain}
          className="mt-2 inline-flex items-center gap-2 text-xs text-[#B5B0C4] transition hover:text-[#FFC83D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.createOwn}</span>
        </button>
      </div>
    </div>
  );
};
