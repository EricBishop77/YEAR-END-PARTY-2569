import React, { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  Users,
  Disc,
  Package,
  ScrollText,
  Wand2,
  Copy,
  Check,
  Globe,
  Gift,
  RotateCcw,
} from 'lucide-react';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { DreamBackdrop } from './components/DreamBackdrop';
import { DreamLineup } from './components/DreamCharacters';
import { AstrolabeStage } from './components/AstrolabeStage';
import { ConstellationMap } from './components/ConstellationMap';
import { SecretSealView } from './components/SecretSealView';
import {
  Participant,
  ExclusionRule,
  FatePair,
  StageDrawRecord,
  LanguageMode,
  SecretSealPayload,
  OrgId,
  ORGANIZATIONS,
  buildGiftChain,
  createParticipant,
  decodeSecretSeal,
} from './utils/fateEngine';
import { celestialAudio } from './utils/audio';

type ActiveMode = 'astrolabe' | 'constellation';

const SAMPLE_MEMBERS: Array<{ name: string; org: OrgId }> = [
  { name: 'มิ้นท์', org: 'gvillage' },
  { name: 'เจมส์', org: 'wolf' },
  { name: 'แพรว', org: 'liberty' },
  { name: 'บอส', org: 'gvillage' },
  { name: 'พลอย', org: 'wolf' },
  { name: 'ท็อป', org: 'liberty' },
];

const STORAGE_KEYS = {
  participants: 'yep_participants_v1',
  exclusions: 'yep_exclusions_v1',
  pairs: 'yep_pairs_v1',
  chronicle: 'yep_chronicle_v1',
  eventTitle: 'yep_event_title_v1',
} as const;

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function App() {
  const [lang, setLang] = useState<LanguageMode>('th');
  const [muted, setMuted] = useState(false);
  const [mode, setMode] = useState<ActiveMode>('astrolabe');
  const [eventTitle, setEventTitle] = useState<string>(() =>
    loadLocal(STORAGE_KEYS.eventTitle, 'เยียร์เอนด์ปาร์ตี้ 2569 — ธีม “คาแรคเตอร์ในฝัน”')
  );
  const [participants, setParticipants] = useState<Participant[]>(() =>
    loadLocal<Participant[]>(STORAGE_KEYS.participants, [])
  );
  const [selectedOrg, setSelectedOrg] = useState<OrgId>('gvillage');
  const [exclusions, setExclusions] = useState<ExclusionRule[]>(() =>
    loadLocal<ExclusionRule[]>(STORAGE_KEYS.exclusions, [])
  );
  const [pairs, setPairs] = useState<FatePair[]>(() =>
    loadLocal<FatePair[]>(STORAGE_KEYS.pairs, [])
  );
  const [chronicle, setChronicle] = useState<StageDrawRecord[]>(() =>
    loadLocal<StageDrawRecord[]>(STORAGE_KEYS.chronicle, [])
  );
  const [nameInput, setNameInput] = useState('');
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [copiedChronicle, setCopiedChronicle] = useState(false);
  const [activeSeal, setActiveSeal] = useState<SecretSealPayload | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.eventTitle, JSON.stringify(eventTitle));
      localStorage.setItem(STORAGE_KEYS.participants, JSON.stringify(participants));
      localStorage.setItem(STORAGE_KEYS.exclusions, JSON.stringify(exclusions));
      localStorage.setItem(STORAGE_KEYS.pairs, JSON.stringify(pairs));
      localStorage.setItem(STORAGE_KEYS.chronicle, JSON.stringify(chronicle));
    } catch {
      // Ignore storage quota errors
    }
  }, [eventTitle, participants, exclusions, pairs, chronicle]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sealToken = params.get('seal');
    if (sealToken) {
      const decoded = decodeSecretSeal(sealToken);
      if (decoded) {
        setActiveSeal(decoded);
      }
    }
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    celestialAudio.setMuted(next);
  };

  const triggerBurst = () => setBurstTrigger((c) => c + 1);

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setParticipants((prev) => [
      ...prev,
      createParticipant(trimmed, prev.length, selectedOrg),
    ]);
    setNameInput('');
    celestialAudio.playChime(1 + (participants.length % 5) * 0.08);
  };

  const handleAddBulk = () => {
    const names = bulkText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) return;
    setParticipants((prev) => [
      ...prev,
      ...names.map((n, i) => createParticipant(n, prev.length + i, selectedOrg)),
    ]);
    setBulkText('');
    setBulkMode(false);
    celestialAudio.playChime(1.2);
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
    setExclusions((prev) => prev.filter((r) => r.aId !== id && r.bId !== id));
  };

  const handleLoadSample = () => {
    setParticipants(
      SAMPLE_MEMBERS.map((m, idx) => createParticipant(m.name, idx, m.org))
    );
    setExclusions([]);
    setPairs([]);
    celestialAudio.playChime(1.15);
  };

  const giftChain = buildGiftChain(chronicle, participants);

  const handleResetChronicle = () => {
    if (!window.confirm(t.resetConfirm)) return;
    const drawn = giftChain.map((link) => link.record.winner);
    setParticipants((prev) => [
      ...prev,
      ...drawn.filter((d) => !prev.some((p) => p.id === d.id)),
    ]);
    setChronicle([]);
  };

  const handleCopyChronicle = () => {
    const lines = giftChain.map(
      ({ record, receivesFrom }, i) =>
        `${i + 1}. ${record.winner.name} (${record.winner.constellation}) ← ${
          receivesFrom
            ? `${t.receivesFrom} ${receivesFrom.name} (${receivesFrom.constellation})`
            : t.waitingNext
        }${record.giftName ? ` — ${record.giftName}` : ''}`
    );
    navigator.clipboard.writeText(`${eventTitle}\n${lines.join('\n')}`);
    setCopiedChronicle(true);
    setTimeout(() => setCopiedChronicle(false), 2000);
  };

  if (activeSeal) {
    return (
      <div className="relative min-h-screen bg-[#24104F]">
        <DreamBackdrop />
        <ConfettiCanvas burstTrigger={burstTrigger} />
        <SecretSealView
          seal={activeSeal}
          lang={lang}
          onTriggerBurst={triggerBurst}
          onExitToMain={() => {
            window.history.replaceState({}, '', window.location.pathname);
            setActiveSeal(null);
          }}
        />
      </div>
    );
  }

  const t = {
    th: {
      brandSub: 'Tri-Unity Gift Exchange',
      modeAstrolabe: 'วงล้อเปิดกล่อง (สุ่มสด)',
      modeConstellation: 'จับคู่ข้ามองค์กร (ซองลับ)',
      inscribeTitle: 'รายชื่อผู้ร่วมงาน (3 องค์กร)',
      soulsCount: 'คน',
      placeholder: 'พิมพ์ชื่อผู้ร่วมงาน...',
      bulkToggle: bulkMode ? 'โหมดพิมพ์ทีละชื่อ' : 'วางรายชื่อหลายคน',
      bulkPlaceholder: 'วางรายชื่อคั่นด้วยบรรทัดใหม่ หรือเครื่องหมายจุลภาค (,)',
      bulkAddBtn: 'เพิ่มทั้งหมดเข้าสังกัดที่เลือก',
      loadSample: 'ตัวอย่าง',
      clearAll: 'ล้างทั้งหมด',
      chronicleTitle: 'บันทึกผลผู้โชคดี',
      chronicleEmpty: 'ยังไม่มีประวัติการสุ่มในงานนี้',
      copyLog: 'คัดลอกผล',
      copied: 'คัดลอกแล้ว',
      chainRule: 'แต่ละคนได้ของจากคนที่สุ่มเจอถัดไป และคนสุดท้ายได้ของจากคนแรก',
      receivesFrom: 'ได้ของจาก',
      waitingNext: 'รอสุ่มคนถัดไป',
      closesLoop: 'ครบวง',
      reset: 'เริ่มใหม่',
      resetConfirm: 'ล้างบันทึกผลทั้งหมด และนำทุกคนที่สุ่มไปแล้วกลับเข้าวงล้อ?',
    },
    en: {
      brandSub: 'Tri-Unity Gift Exchange',
      modeAstrolabe: 'Unbox Wheel',
      modeConstellation: 'Cross-Org Exchange',
      inscribeTitle: 'Members (3 Organizations)',
      soulsCount: 'Members',
      placeholder: 'Enter member name...',
      bulkToggle: bulkMode ? 'Single Entry' : 'Bulk Paste',
      bulkPlaceholder: 'Paste names separated by new lines or commas...',
      bulkAddBtn: 'Add All to Selected Org',
      loadSample: 'Sample',
      clearAll: 'Clear',
      chronicleTitle: 'Winner Chronicle',
      chronicleEmpty: 'No winners drawn in this session yet.',
      copyLog: 'Copy List',
      copied: 'Copied',
      chainRule: 'Each person gets the gift of the next name drawn; the last gets the first person’s gift.',
      receivesFrom: 'Gets gift from',
      waitingNext: 'Waiting for the next draw',
      closesLoop: 'Loop complete',
      reset: 'Restart',
      resetConfirm: 'Clear all results and return everyone already drawn to the wheel?',
    },
  }[lang];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#24104F] text-[#FAF6F0]">
      <DreamBackdrop />
      <ConfettiCanvas burstTrigger={burstTrigger} />

      {/* Top Tri-Unity Navigation with all 3 Organization Logos */}
      <header className="relative z-20 border-b border-[#FFC83D]/20 bg-[#0D0A24]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          {/* 3-Logo Crest & Event Title */}
          <div className="flex w-full min-w-0 items-center gap-3 sm:w-auto sm:gap-3.5">
            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <img
                src="/logos/g-village.png"
                alt="G Village Co-Creation Hub"
                className="h-8 w-8 rounded-xl border-2 border-[#FFC83D]/70 sm:h-10 sm:w-10 bg-white object-contain p-0.5 shadow-md"
              />
              <img
                src="/logos/wolf-crest.jpg"
                alt="Security Pitch"
                className="h-8 w-8 rounded-xl border-2 border-[#6E7BFF]/80 sm:h-10 sm:w-10 object-cover shadow-md"
              />
              <img
                src="/logos/liberty-box.jpg"
                alt="Liberty Box"
                className="h-8 w-8 rounded-xl border-2 border-[#D4B08C]/80 sm:h-10 sm:w-10 object-cover shadow-md"
              />
            </div>

            <div className="min-w-0 flex-1 sm:flex-none">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-[0.14em] text-gold-gradient sm:text-base">
                  YEAR-END PARTY 2569
                </span>
                <span className="hidden rounded-full border border-[#FFC83D]/30 bg-[#1B1464]/60 px-2 py-0.5 text-[10px] text-[#FFE699] sm:inline-block">
                  @ Life House Studio
                </span>
              </div>
              <input
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                aria-label="Event Title"
                className="mt-0.5 w-full bg-transparent text-xs text-ellipsis text-[#CFCBD8] focus:text-white focus:outline-none sm:w-80"
              />
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-1.5 rounded-2xl border border-white/15 bg-[#141038]/90 p-1">
            <button
              onClick={() => setMode('astrolabe')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                mode === 'astrolabe'
                  ? 'bg-gradient-to-r from-[#FFC83D] to-[#FFE699] text-[#0B091D] shadow-sm'
                  : 'text-[#CFCBD8] hover:text-white'
              }`}
            >
              <Disc className="h-3.5 w-3.5" />
              <span>{t.modeAstrolabe}</span>
            </button>
            <button
              onClick={() => setMode('constellation')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                mode === 'constellation'
                  ? 'bg-gradient-to-r from-[#8E735B] to-[#D4B08C] text-[#0B091D] shadow-sm'
                  : 'text-[#CFCBD8] hover:text-white'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              <span>{t.modeConstellation}</span>
            </button>
          </div>

          {/* Language & Sound Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'th' ? 'en' : 'th')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#E2DFEB] transition hover:border-[#FFC83D]/50 hover:text-white"
            >
              <Globe className="h-3.5 w-3.5 text-[#FFC83D]" />
              <span>{lang === 'th' ? 'TH' : 'EN'}</span>
            </button>
            <button
              onClick={toggleMute}
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-[#E2DFEB] transition hover:border-[#FFC83D]/50 hover:text-white"
              title={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX className="h-4 w-4 text-[#FF4D5A]" /> : <Volume2 className="h-4 w-4 text-[#FFC83D]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Poster Event Info Strip */}
      <div className="relative z-10 border-b border-white/10 bg-[#141038]/60 px-4 py-2 text-center text-[11px] text-[#DFDAE8] backdrop-blur-md">
        <span className="font-medium text-[#FFC83D]">ศุกร์ที่ 25 ธ.ค. 2569 • 18.30 น. @ Life House Studio</span>
        <span className="mx-2 text-white/30">|</span>
        <span>กติกาจับฉลาก: งบขั้นต่ำหลังหักส่วนลด 300 บาท (งดของกินทุกชนิด)</span>
        <span className="mx-2 hidden text-white/30 md:inline">|</span>
        <span className="hidden text-[#A8E038] md:inline">ไม่มีฝันร้ายอินโทรเวิร์ต • รางวัลใหญ่ผู้บริหาร 100,000 บ. (หัก ณ ที่จ่าย 99%)</span>
      </div>

      {/* Main Workspace */}
      <main className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pt-4 pb-7 sm:px-6 lg:grid-cols-12">
        <DreamLineup className="-mb-6 lg:col-span-12" />

        {/* Left Sidebar: Member List & Org Tagging */}
        <aside className="flex flex-col gap-6 lg:col-span-4">
          <section className="glass-observatory rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#FFC83D]" />
                <h2 className="font-ceremonial text-base font-semibold text-[#FFF6D6]">
                  {t.inscribeTitle}
                </h2>
              </div>
              <span className="rounded-full border border-[#FFC83D]/35 bg-[#1B1464]/70 px-2.5 py-0.5 text-xs font-medium text-[#FFC83D]">
                {participants.length} {t.soulsCount}
              </span>
            </div>

            {/* Organization Selector Pills */}
            <div className="mt-4 grid grid-cols-3 gap-1.5">
              {(['gvillage', 'wolf', 'liberty'] as OrgId[]).map((orgId) => {
                const org = ORGANIZATIONS[orgId];
                const isSelected = selectedOrg === orgId;
                return (
                  <button
                    key={orgId}
                    type="button"
                    onClick={() => setSelectedOrg(orgId)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-[11px] font-medium transition ${
                      isSelected
                        ? `${org.bgClass} shadow-sm`
                        : 'border-white/10 bg-[#0B091D]/50 text-[#9B95B0] hover:border-white/25'
                    }`}
                  >
                    <img
                      src={org.logo}
                      alt={org.name}
                      className="h-6 w-6 rounded-lg object-cover"
                    />
                    <span className="truncate">{org.name}</span>
                  </button>
                );
              })}
            </div>

            {!bulkMode ? (
              <form onSubmit={handleAddSingle} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={t.placeholder}
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#0B091D]/80 px-3.5 py-2.5 text-sm text-[#FAF6F0] placeholder-[#7E7896] focus:border-[#FFC83D]/70 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center rounded-xl bg-[#FFC83D] px-3.5 text-[#0B091D] transition hover:brightness-110"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <div className="mt-3 flex flex-col gap-2">
                <textarea
                  rows={3}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={t.bulkPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#0B091D]/80 p-3 text-sm text-[#FAF6F0] placeholder-[#7E7896] focus:border-[#FFC83D]/70 focus:outline-none"
                />
                <button
                  onClick={handleAddBulk}
                  className="rounded-xl bg-[#FFC83D] py-2 text-xs font-semibold text-[#0B091D] transition hover:brightness-110"
                >
                  {t.bulkAddBtn}
                </button>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between text-xs text-[#B5B0C4]">
              <button
                onClick={() => setBulkMode(!bulkMode)}
                className="underline decoration-[#FFC83D]/40 underline-offset-4 hover:text-[#FFC83D]"
              >
                {t.bulkToggle}
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLoadSample}
                  className="inline-flex items-center gap-1 hover:text-[#FFC83D]"
                >
                  <Wand2 className="h-3 w-3" />
                  <span>{t.loadSample}</span>
                </button>
                {participants.length > 0 && (
                  <button
                    onClick={() => {
                      setParticipants([]);
                      setExclusions([]);
                      setPairs([]);
                    }}
                    className="hover:text-[#FF4D5A]"
                  >
                    {t.clearAll}
                  </button>
                )}
              </div>
            </div>

            {/* Participant List */}
            <div className="mt-4 max-h-[260px] space-y-2 overflow-y-auto pr-1">
              {participants.map((p) => {
                const orgMeta = ORGANIZATIONS[p.org];
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0B091D]/65 px-3 py-2 text-sm transition hover:border-[#FFC83D]/35"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={orgMeta.logo}
                        alt={orgMeta.name}
                        className="h-5 w-5 rounded-md object-cover"
                      />
                      <span className="font-medium text-[#FAF6F0]">{p.name}</span>
                      <span className={`rounded-md border px-1.5 py-0.5 text-[10px] ${orgMeta.bgClass}`}>
                        {orgMeta.name}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveParticipant(p.id)}
                      className="text-[#7E7896] transition hover:text-[#FF4D5A]"
                      aria-label={`Remove ${p.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Winner Chronicle */}
          <section className="glass-observatory-subtle rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ScrollText className="h-4 w-4 text-[#2BC4F3]" />
                <h2 className="font-ceremonial text-base font-semibold text-[#FFF6D6]">
                  {t.chronicleTitle}
                </h2>
              </div>
              {chronicle.length > 0 && (
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    onClick={handleResetChronicle}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-[#CFCBD8] hover:border-[#FF4D5A]/60 hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{t.reset}</span>
                  </button>
                  <button
                    onClick={handleCopyChronicle}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-[#CFCBD8] hover:border-[#FFC83D]/45 hover:text-white"
                  >
                    {copiedChronicle ? (
                      <>
                        <Check className="h-3 w-3 text-[#A8E038]" />
                        <span>{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>{t.copyLog}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-[#B5B0C4]">{t.chainRule}</p>

            {chronicle.length === 0 ? (
              <p className="mt-3 text-xs text-[#7E7896]">{t.chronicleEmpty}</p>
            ) : (
              <div className="mt-3 max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {chronicle.map((rec, idx) => {
                  const link = giftChain.find((l) => l.record.id === rec.id);
                  return (
                    <div
                      key={rec.id}
                      className="rounded-xl border border-white/10 bg-[#0B091D]/65 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between text-[#7E7896]">
                        <span>
                          #{chronicle.length - idx} • {rec.winner.constellation}
                        </span>
                        <span>{rec.timestamp}</span>
                      </div>
                      <p className="mt-0.5 font-medium text-[#FFF6D6]">
                        {rec.winner.name}
                        {rec.giftName && (
                          <span className="text-[#FFC83D]"> • {rec.giftName}</span>
                        )}
                      </p>
                      {link && (
                        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 border-t border-white/10 pt-1.5">
                          <Gift className="h-3.5 w-3.5 text-[#FFC83D]" />
                          {link.receivesFrom ? (
                            <>
                              <span className="text-[#CFCBD8]">{t.receivesFrom}</span>
                              <strong className="text-sm font-semibold text-[#2BC4F3]">
                                {link.receivesFrom.name}
                              </strong>
                              {link.closesLoop && (
                                <span className="rounded-md bg-[#A8E038]/15 px-1.5 py-0.5 text-[10px] text-[#A8E038]">
                                  {t.closesLoop}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-[#B5B0C4]">{t.waitingNext}</span>
                          )}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </aside>

        {/* Right Main Stage */}
        <section className="glass-observatory rounded-3xl p-5 sm:p-8 lg:col-span-8">
          {mode === 'astrolabe' ? (
            <AstrolabeStage
              participants={participants}
              giftChain={giftChain}
              lang={lang}
              onDrawComplete={(rec) => setChronicle((prev) => [rec, ...prev])}
              onRemoveParticipant={handleRemoveParticipant}
              onTriggerBurst={triggerBurst}
            />
          ) : (
            <ConstellationMap
              participants={participants}
              exclusions={exclusions}
              pairs={pairs}
              eventTitle={eventTitle}
              lang={lang}
              onAddExclusion={(aId, bId) =>
                setExclusions((prev) => [
                  ...prev,
                  { id: `ex-${Date.now()}`, aId, bId },
                ])
              }
              onRemoveExclusion={(id) =>
                setExclusions((prev) => prev.filter((r) => r.id !== id))
              }
              onPairsGenerated={setPairs}
              onToggleRevealPair={(pairId) =>
                setPairs((prev) =>
                  prev.map((p) =>
                    p.id === pairId ? { ...p, revealed: !p.revealed } : p
                  )
                )
              }
              onTriggerBurst={triggerBurst}
            />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
