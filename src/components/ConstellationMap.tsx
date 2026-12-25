import React, { useState } from 'react';
import {
  Sparkles,
  Link2,
  Check,
  Eye,
  EyeOff,
  ShieldAlert,
  Plus,
  Trash2,
  Package,
  Shuffle,
} from 'lucide-react';
import {
  Participant,
  ExclusionRule,
  FatePair,
  LanguageMode,
  ORGANIZATIONS,
  generateConstellationPairs,
  encodeSecretSeal,
} from '../utils/fateEngine';
import { celestialAudio } from '../utils/audio';

interface ConstellationMapProps {
  participants: Participant[];
  exclusions: ExclusionRule[];
  pairs: FatePair[];
  eventTitle: string;
  lang: LanguageMode;
  onAddExclusion: (aId: string, bId: string) => void;
  onRemoveExclusion: (id: string) => void;
  onPairsGenerated: (pairs: FatePair[]) => void;
  onToggleRevealPair: (pairId: string) => void;
  onTriggerBurst: () => void;
}

export const ConstellationMap: React.FC<ConstellationMapProps> = ({
  participants,
  exclusions,
  pairs,
  eventTitle,
  lang,
  onAddExclusion,
  onRemoveExclusion,
  onPairsGenerated,
  onToggleRevealPair,
  onTriggerBurst,
}) => {
  const [ruleA, setRuleA] = useState('');
  const [ruleB, setRuleB] = useState('');
  const [crossOrgOnly, setCrossOrgOnly] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleWeave = () => {
    const res = generateConstellationPairs(participants, exclusions, crossOrgOnly);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setErrorMsg(null);
    celestialAudio.playGrandReveal();
    onTriggerBurst();
    onPairsGenerated(res.pairs);
  };

  const handleAddRule = () => {
    if (!ruleA || !ruleB || ruleA === ruleB) return;
    const exists = exclusions.some(
      (r) => (r.aId === ruleA && r.bId === ruleB) || (r.aId === ruleB && r.bId === ruleA)
    );
    if (!exists) {
      onAddExclusion(ruleA, ruleB);
      celestialAudio.playChime(1.1);
    }
    setRuleA('');
    setRuleB('');
  };

  const copySecretLink = (pair: FatePair) => {
    const token = encodeSecretSeal(pair, eventTitle);
    const url = `${window.location.origin}${window.location.pathname}?seal=${token}`;
    navigator.clipboard.writeText(url);
    celestialAudio.playChime(1.3);
    setCopiedId(pair.id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const t = {
    th: {
      badge: 'Secret Exchange • Liberty Box',
      title: 'จับคู่แลกของขวัญข้าม 3 องค์กร',
      subtitle:
        'สุ่มจับคู่แบบไม่มีใครได้ตัวเอง 100% เลือกจับคู่ข้ามองค์กรได้ พร้อมลิงก์เปิดกล่องลับเฉพาะบุคคล',
      crossOrgLabel: 'บังคับจับคู่ข้ามองค์กรเท่านั้น (G Village ↔ Security Pitch ↔ Liberty Box)',
      exclusionTitle: 'คู่ที่ห้ามจับได้กันเอง',
      selectFirst: 'เลือกคนที่ 1',
      selectSecond: 'เลือกคนที่ 2',
      addRule: 'เพิ่มเงื่อนไข',
      weaveBtn: pairs.length > 0 ? 'สุ่มจับคู่กล่องใหม่' : 'สุ่มจับคู่กล่องของขวัญ',
      mapHint: 'กด "คัดลอกกล่องลับ" ส่งให้เพื่อนเปิดกล่อง Liberty Box ดูชื่อผู้รับบนมือถือตัวเองได้เลย',
      giver: 'ผู้ให้ของขวัญ',
      receiver: 'ผู้รับของขวัญ',
      copySeal: 'คัดลอกกล่องลับ',
      copied: 'คัดลอกแล้ว!',
      hiddenName: 'กล่องปิดผนึกลับ',
    },
    en: {
      badge: 'Secret Exchange • Liberty Box',
      title: 'Cross-Organization Gift Exchange',
      subtitle:
        'Guaranteed zero self-draw pairing with optional Cross-Org Mixing & Private Unbox Links',
      crossOrgLabel: 'Force Cross-Organization Pairing (Mix G Village ↔ Security Pitch ↔ Liberty Box)',
      exclusionTitle: 'Exclusion Pairs (Must Not Match)',
      selectFirst: 'Select member 1',
      selectSecond: 'Select member 2',
      addRule: 'Add Rule',
      weaveBtn: pairs.length > 0 ? 'Re-Shuffle Gift Boxes' : 'Pair & Seal Gift Boxes',
      mapHint: 'Copy each Private Unbox Link to send via chat — recipients unbox their match on their own phone!',
      giver: 'Gift Giver',
      receiver: 'Gift Recipient',
      copySeal: 'Copy Secret Link',
      copied: 'Copied!',
      hiddenName: 'Sealed Liberty Box',
    },
  }[lang];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D4B08C]/45 bg-[#8E735B]/25 px-3.5 py-1 text-xs tracking-widest text-[#F5E6D3] uppercase">
          <Package className="h-3.5 w-3.5 text-[#FFC83D]" />
          <span>{t.badge}</span>
        </div>
        <h2 className="font-ceremonial text-2xl font-semibold text-balance text-gold-gradient sm:text-3xl">
          {t.title}
        </h2>
        <p className="text-sm text-balance text-[#CFCBD8]">{t.subtitle}</p>
      </div>

      {/* Interactive Network Map */}
      <div className="glass-observatory relative h-[260px] w-full overflow-hidden rounded-3xl sm:h-[300px]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="triThread" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFC83D" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#2BC4F3" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#D4B08C" stopOpacity="0.9" />
            </linearGradient>
          </defs>

          <circle cx="50" cy="50" r="22" fill="none" stroke="rgba(255,200,61,0.1)" strokeWidth="0.3" />
          <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(110,123,255,0.14)" strokeWidth="0.3" />

          {exclusions.map((rule) => {
            const a = participants.find((p) => p.id === rule.aId);
            const b = participants.find((p) => p.id === rule.bId);
            if (!a || !b) return null;
            return (
              <line
                key={rule.id}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="rgba(255, 77, 90, 0.45)"
                strokeWidth="0.45"
                strokeDasharray="1.2 1.2"
              />
            );
          })}

          {pairs.map((pair) => {
            if (!pair.revealed) return null;
            const mx = (pair.giver.x + pair.receiver.x) / 2;
            const my = (pair.giver.y + pair.receiver.y) / 2 - 8;
            return (
              <path
                key={pair.id}
                d={`M ${pair.giver.x} ${pair.giver.y} Q ${mx} ${my} ${pair.receiver.x} ${pair.receiver.y}`}
                fill="none"
                stroke="url(#triThread)"
                strokeWidth="0.6"
              />
            );
          })}
        </svg>

        {participants.map((p) => {
          const orgMeta = ORGANIZATIONS[p.org];
          return (
            <div
              key={p.id}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
            >
              <img
                src={orgMeta.logo}
                alt={orgMeta.name}
                className="mx-auto h-5 w-5 rounded-full border border-white/40 object-cover shadow-md"
              />
              <span className="mt-1 block rounded-md border border-white/15 bg-[#0B091D]/85 px-2 py-0.5 text-[11px] font-medium text-[#FAF6F0] backdrop-blur-sm">
                {p.name}
              </span>
            </div>
          );
        })}

        {participants.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-center text-xs text-[#7E7896] sm:text-sm">
            <span className="max-w-[34%] text-balance">
              Add members to visualize the Tri-Unity Exchange
            </span>
          </div>
        )}
      </div>

      {/* Cross-Org & Exclusion Rules */}
      <div className="glass-observatory-subtle flex flex-col gap-4 rounded-2xl p-4">
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#2BC4F3]/25 bg-[#2BC4F3]/10 px-3.5 py-2.5 text-xs font-medium text-[#BCEEFF] select-none">
          <input
            type="checkbox"
            checked={crossOrgOnly}
            onChange={(e) => setCrossOrgOnly(e.target.checked)}
            className="h-4 w-4 accent-[#2BC4F3]"
          />
          <Shuffle className="h-4 w-4 text-[#2BC4F3]" />
          <span>{t.crossOrgLabel}</span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[#FF85A1]">
            <ShieldAlert className="h-4 w-4" />
            <span>{t.exclusionTitle}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={ruleA}
              onChange={(e) => setRuleA(e.target.value)}
              className="rounded-lg border border-white/15 bg-[#0B091D] px-2.5 py-1.5 text-xs text-[#FAF6F0]"
            >
              <option value="">{t.selectFirst}</option>
              {participants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.constellation})
                </option>
              ))}
            </select>
            <span className="text-xs text-[#7E7896]">✕</span>
            <select
              value={ruleB}
              onChange={(e) => setRuleB(e.target.value)}
              className="rounded-lg border border-white/15 bg-[#0B091D] px-2.5 py-1.5 text-xs text-[#FAF6F0]"
            >
              <option value="">{t.selectSecond}</option>
              {participants
                .filter((p) => p.id !== ruleA)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.constellation})
                  </option>
                ))}
            </select>
            <button
              onClick={handleAddRule}
              disabled={!ruleA || !ruleB}
              className="inline-flex items-center gap-1 rounded-lg border border-[#FF4D5A]/40 bg-[#FF4D5A]/15 px-3 py-1.5 text-xs font-medium text-[#FFD6D9] transition hover:bg-[#FF4D5A]/30 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.addRule}</span>
            </button>
          </div>
        </div>

        {exclusions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {exclusions.map((rule) => {
              const a = participants.find((p) => p.id === rule.aId);
              const b = participants.find((p) => p.id === rule.bId);
              if (!a || !b) return null;
              return (
                <span
                  key={rule.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FF4D5A]/35 bg-[#FF4D5A]/15 px-3 py-1 text-xs text-[#FFD6D9]"
                >
                  <span>
                    {a.name} ✕ {b.name}
                  </span>
                  <button
                    onClick={() => onRemoveExclusion(rule.id)}
                    className="text-[#FF4D5A] hover:text-white"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              );
            })}
          </div>
        )}

        {errorMsg && (
          <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            {errorMsg}
          </p>
        )}

        <button
          onClick={handleWeave}
          disabled={participants.length < 2}
          className="shimmer-btn flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C89D72] via-[#FFC83D] to-[#C89D72] py-3 text-sm font-semibold text-[#0B091D] shadow-[0_0_28px_rgba(255,200,61,0.3)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Sparkles className="h-4 w-4" />
          <span>{t.weaveBtn}</span>
        </button>
      </div>

      {/* Generated Pairs */}
      {pairs.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-center text-xs text-[#CFCBD8]">{t.mapHint}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {pairs.map((pair) => (
              <div
                key={pair.id}
                className="glass-observatory-subtle flex flex-col justify-between gap-3 rounded-2xl p-4 transition hover:border-[#FFC83D]/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] tracking-wider text-[#7E7896] uppercase">
                      {t.giver} • {pair.giver.constellation}
                    </span>
                    <p className="font-ceremonial text-base font-semibold text-[#FFF6D6]">
                      {pair.giver.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] tracking-wider text-[#7E7896] uppercase">
                      {t.receiver}
                    </span>
                    <p className="font-ceremonial text-base font-semibold text-[#2BC4F3]">
                      {pair.revealed ? pair.receiver.name : `📦 ${t.hiddenName}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-white/10 pt-3">
                  <button
                    onClick={() => copySecretLink(pair)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#FFC83D]/35 bg-[#FFC83D]/15 py-2 text-xs font-medium text-[#FFF6D6] transition hover:bg-[#FFC83D]/25"
                  >
                    {copiedId === pair.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#A8E038]" />
                        <span className="text-[#A8E038]">{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5" />
                        <span>{t.copySeal}</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      celestialAudio.playChime(pair.revealed ? 0.8 : 1.2);
                      onToggleRevealPair(pair.id);
                    }}
                    className="rounded-xl border border-white/15 bg-white/5 p-2 text-[#CFCBD8] transition hover:bg-white/10 hover:text-white"
                    title={pair.revealed ? 'Hide' : 'Reveal'}
                  >
                    {pair.revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
