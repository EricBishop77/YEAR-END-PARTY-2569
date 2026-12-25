export type LanguageMode = 'th' | 'en';

export type OrgId = 'gvillage' | 'wolf' | 'liberty';

export interface OrgMeta {
  id: OrgId;
  name: string;
  taglineTh: string;
  taglineEn: string;
  color: string;
  bgClass: string;
  logo: string;
}

export const ORGANIZATIONS: Record<OrgId, OrgMeta> = {
  gvillage: {
    id: 'gvillage',
    name: 'G Village',
    taglineTh: 'Co-Creation Hub • ความคิดสร้างสรรค์ไร้ขีดจำกัด',
    taglineEn: 'Co-Creation Hub • Boundless Creativity',
    color: '#FFC83D',
    bgClass: 'border-[#FFC83D]/40 bg-[#FFC83D]/15 text-[#FFE699]',
    logo: '/logos/g-village.png',
  },
  wolf: {
    id: 'wolf',
    name: 'Security Pitch',
    taglineTh: 'ความมั่นคงปลอดภัย เฉียบคม และเชื่อถือได้',
    taglineEn: 'Cybersecurity, Trust & Sharp Precision',
    color: '#6E7BFF',
    bgClass: 'border-[#6E7BFF]/45 bg-[#1B1464]/50 text-[#C7CEFF]',
    logo: '/logos/wolf-crest.jpg',
  },
  liberty: {
    id: 'liberty',
    name: 'Liberty Box',
    taglineTh: 'เปิดกล่องแห่งอิสรภาพและความสุขที่แบ่งปัน',
    taglineEn: 'Unbox Freedom & Shared Joy',
    color: '#D4B08C',
    bgClass: 'border-[#C89D72]/45 bg-[#8E735B]/30 text-[#F5E6D3]',
    logo: '/logos/liberty-box.jpg',
  },
};

export interface Participant {
  id: string;
  name: string;
  org: OrgId;
  constellation: string; // Org display label
  starColor: string;
  x: number;
  y: number;
}

export interface ExclusionRule {
  id: string;
  aId: string;
  bId: string;
}

export interface FateProphecy {
  archetypeTh: string;
  archetypeEn: string;
  prophecyTh: string;
  prophecyEn: string;
  resonance: number;
}

export interface FatePair {
  id: string;
  giver: Participant;
  receiver: Participant;
  prophecy: FateProphecy;
  revealed: boolean;
}

export interface StageDrawRecord {
  id: string;
  timestamp: string;
  winner: Participant;
  giftName?: string;
  prophecy: FateProphecy;
}

export interface GiftChainLink {
  record: StageDrawRecord;
  /** Whose gift this person receives; null while the next name is still to be drawn. */
  receivesFrom: Participant | null;
  /** True for the last person, who receives the first person's gift. */
  closesLoop: boolean;
}

/**
 * Each drawn person receives the gift of the person drawn right after them, and
 * the last person receives the first person's gift once nobody is left to draw.
 * `chronicle` is newest-first; the returned chain is in draw order.
 */
export function buildGiftChain(
  chronicle: StageDrawRecord[],
  participants: Participant[]
): GiftChainLink[] {
  const drawn = new Set<string>();
  const order = [...chronicle].reverse().filter((rec) => {
    if (drawn.has(rec.winner.id)) return false;
    drawn.add(rec.winner.id);
    return true;
  });
  const everyoneDrawn = participants.every((p) => drawn.has(p.id));

  return order.map((record, i) => {
    if (i < order.length - 1) {
      return { record, receivesFrom: order[i + 1].winner, closesLoop: false };
    }
    const closesLoop = everyoneDrawn && order.length > 1;
    return { record, receivesFrom: closesLoop ? order[0].winner : null, closesLoop };
  });
}

export interface SecretSealPayload {
  g: string;
  r: string;
  gc: string;
  rc: string;
  pt: string;
  pe: string;
  at: string;
  ae: string;
  res: number;
  ev: string;
}

const ORG_ORDER: OrgId[] = ['gvillage', 'wolf', 'liberty'];

const TRI_UNITY_MESSAGES: Array<{
  archetypeTh: string;
  archetypeEn: string;
  prophecyTh: string;
  prophecyEn: string;
}> = [
  {
    archetypeTh: 'คำอวยพรปีใหม่',
    archetypeEn: 'New Year Blessing',
    prophecyTh:
      'ขอให้ปีใหม่ที่จะมาถึงนี้เต็มไปด้วยรอยยิ้ม ความสุข และความทรงจำดีๆ ในทุกๆ วันนะครับ',
    prophecyEn:
      'May the coming year bring you endless smiles, warmth, and wonderful memories every single day.',
  },
  {
    archetypeTh: 'คำอวยพรแห่งความสำเร็จ',
    archetypeEn: 'Wish for Success',
    prophecyTh:
      'ขอให้การงานราบรื่น คิดสิ่งใดสมปรารถนา มีพลังใจที่ดี และประสบความสำเร็จในทุกเป้าหมายที่ตั้งไว้',
    prophecyEn:
      'Wishing you smooth sailing in your work, boundless energy, and success in every goal you set.',
  },
  {
    archetypeTh: 'คำอวยพรแห่งสุขภาพและความสุข',
    archetypeEn: 'Health & Happiness',
    prophecyTh:
      'ขอให้มีสุขภาพร่างกายแข็งแรง จิตใจเบิกบานแจ่มใส และรายล้อมด้วยผู้คนที่รักและหวังดีเสมอ',
    prophecyEn:
      'Wishing you strong health, a peaceful heart, and the warmth of loved ones around you always.',
  },
  {
    archetypeTh: 'คำอวยพรแห่งโชคลาภ',
    archetypeEn: 'Fortune & Abundance',
    prophecyTh:
      'ขอให้มีแต่เรื่องราวดีๆ โอกาสดีๆ และความโชคดีเข้ามาไม่ขาดสายตลอดทั้งปีใหม่นี้',
    prophecyEn:
      'May good news, great opportunities, and bright fortune flow your way throughout the new year.',
  },
  {
    archetypeTh: 'คำอวยพรแห่งมิตรภาพ',
    archetypeEn: 'Spirit of Friendship',
    prophecyTh:
      'ขอบคุณที่ร่วมเดินทางและสร้างช่วงเวลาดีๆ ด้วยกันมาตลอดปี ขอให้ของขวัญชิ้นนี้เป็นอีกหนึ่งความประทับใจครับ',
    prophecyEn:
      'Thank you for sharing great moments together all year. May this gift add another joyful memory tonight.',
  },
  {
    archetypeTh: 'คำอวยพรส่งท้ายปี',
    archetypeEn: 'Year-End Gratitude',
    prophecyTh:
      'ขอให้ทิ้งเรื่องเหนื่อยล้าไว้ในปีเก่า และก้าวเข้าสู่ปีใหม่ด้วยความสดใส มีความสุขในทุกก้าวที่เดินครับ',
    prophecyEn:
      'Leave all worries in the past year and step into the new year with brightness and joy in every step.',
  },
];

export function createParticipant(name: string, index: number, org?: OrgId): Participant {
  const chosenOrg = org ?? ORG_ORDER[index % ORG_ORDER.length];
  const meta = ORGANIZATIONS[chosenOrg];

  const angle = (index * 137.5 * Math.PI) / 180;
  const radius = 22 + ((index * 17) % 24);
  const x = Math.min(88, Math.max(12, 50 + Math.cos(angle) * radius));
  const y = Math.min(86, Math.max(14, 50 + Math.sin(angle) * radius));

  return {
    id: `member-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    org: chosenOrg,
    constellation: meta.name,
    starColor: meta.color,
    x,
    y,
  };
}

export function generateProphecy(seedStr: string): FateProphecy {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const chosen = TRI_UNITY_MESSAGES[hash % TRI_UNITY_MESSAGES.length];
  const resonance = 92 + (hash % 8);
  return {
    ...chosen,
    resonance,
  };
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateConstellationPairs(
  participants: Participant[],
  exclusions: ExclusionRule[],
  crossOrgOnly = false
): { pairs: FatePair[]; error?: string } {
  if (participants.length < 2) {
    return {
      pairs: [],
      error: 'ต้องมีผู้ร่วมงานอย่างน้อย 2 คน / At least 2 participants are required.',
    };
  }

  const forbidden = new Set<string>();
  for (const rule of exclusions) {
    forbidden.add(`${rule.aId}->${rule.bId}`);
    forbidden.add(`${rule.bId}->${rule.aId}`);
  }

  const n = participants.length;
  const givers = shuffleArray(participants);
  const usedReceivers = new Set<string>();
  const assignment: Participant[] = new Array(n);

  let steps = 0;
  const MAX_STEPS = 25000;

  function backtrack(idx: number): boolean {
    if (steps++ > MAX_STEPS) return false;
    if (idx === n) return true;

    const giver = givers[idx];
    const candidates = shuffleArray(participants).filter(
      (r) =>
        r.id !== giver.id &&
        !usedReceivers.has(r.id) &&
        !forbidden.has(`${giver.id}->${r.id}`) &&
        (!crossOrgOnly || r.org !== giver.org)
    );

    for (const receiver of candidates) {
      usedReceivers.add(receiver.id);
      assignment[idx] = receiver;
      if (backtrack(idx + 1)) return true;
      usedReceivers.delete(receiver.id);
    }
    return false;
  }

  const ok = backtrack(0);
  if (!ok) {
    return {
      pairs: [],
      error: crossOrgOnly
        ? 'จำนวนคนในแต่ละองค์กรไม่สมดุลพอสำหรับการจับคู่ข้ามองค์กร ลองปิดโหมดข้ามองค์กรหรือเพิ่มคน / Cross-org balance cannot be satisfied with current rules.'
        : 'เงื่อนไขห้ามจับได้กันเองซับซ้อนเกินไป กรุณาลดเงื่อนไขบางข้อ / Exclusion rules make a valid pairing impossible.',
    };
  }

  const pairs: FatePair[] = givers.map((giver, idx) => {
    const receiver = assignment[idx];
    return {
      id: `pair-${giver.id}-${receiver.id}`,
      giver,
      receiver,
      prophecy: generateProphecy(`${giver.name}:${receiver.name}:${Date.now()}`),
      revealed: false,
    };
  });

  return { pairs };
}

export function encodeSecretSeal(pair: FatePair, eventTitle: string): string {
  const payload: SecretSealPayload = {
    g: pair.giver.name,
    r: pair.receiver.name,
    gc: pair.giver.constellation,
    rc: pair.receiver.constellation,
    pt: pair.prophecy.prophecyTh,
    pe: pair.prophecy.prophecyEn,
    at: pair.prophecy.archetypeTh,
    ae: pair.prophecy.archetypeEn,
    res: pair.prophecy.resonance,
    ev: eventTitle || 'เยียร์เอนด์ปาร์ตี้ 2569 — ธีม “คาแรคเตอร์ในฝัน”',
  };

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSecretSeal(token: string): SecretSealPayload | null {
  try {
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as SecretSealPayload;
    if (!parsed.g || !parsed.r) return null;
    return parsed;
  } catch {
    return null;
  }
}
