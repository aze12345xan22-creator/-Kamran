import type { Character, CharacterId, DialogueEntry, Difficulty } from './types';

export const COURTYARD_BG = '/src/assets/images/courtyard_bg_1798562194007.jpg';

export const CHARACTERS: Character[] = [
  {
    id: 'rashad',
    name: 'Rəşad',
    role: 'Zarafatcıl',
    image: '/src/assets/images/char_rashad_1798562194599.jpg',
    backdropClass: 'bg-[#E9C98A]',
    accentHex: '#234C6B',
    neLines: ['Nə?!', 'Nə dedin?', 'Nə?'],
    ufLines: ['Uf!', 'Uf...', 'Ufff, yenə!'],
    normalReplies: ['Hə, yaxşı.', 'Doğrudan?', 'Aha, lap yaxşı.'],
  },
  {
    id: 'aygun',
    name: 'Aygün',
    role: 'Hazırcavab',
    image: '/src/assets/images/char_aygun_1798562194488.jpg',
    backdropClass: 'bg-[#B4CAAE]',
    accentHex: '#9C6D14',
    neLines: ['Nə?!', 'Nə?', 'Bir də, nə?!'],
    ufLines: ['Uf...', 'Uf!', 'Ufff!'],
    normalReplies: ['Super!', 'Bəli, elədir.', 'Aydındır.'],
  },
  {
    id: 'elcin',
    name: 'Elçin',
    role: 'Sakit çayçı',
    image: '/src/assets/images/char_elcin_1798562194699.jpg',
    backdropClass: 'bg-[#A6D3F2]',
    accentHex: '#3E6B48',
    neLines: ['Nə?', 'Nə?!', 'Bəs nə?'],
    ufLines: ['Uf...', 'Uf, əlimdən!', 'Uf!'],
    normalReplies: ['Çay süzüm.', 'Razıyam.', 'Düzdür.'],
  },
  {
    id: 'narmin',
    name: 'Nərmin',
    role: 'Həyəcanlı',
    image: '/src/assets/images/char_narmin_1798562195967.jpg',
    backdropClass: 'bg-[#F5D3B3]',
    accentHex: '#C8332B',
    neLines: ['NƏ?!', 'Nə?!', 'Ay da, nə?!'],
    ufLines: ['Ufff!', 'Uf!', 'Uf, yaxşı da...'],
    normalReplies: ['Nə qəşəng!', 'Hə, əla!', 'Mən də elə.'],
  },
];

export const CHARACTER_MAP: Record<CharacterId, Character> = CHARACTERS.reduce(
  (acc, char) => {
    acc[char.id] = char;
    return acc;
  },
  {} as Record<CharacterId, Character>
);

export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { label: string; timeLimitMs: number; scoreBonus: number; hint: string }
> = {
  easy: {
    label: 'Rahat',
    timeLimitMs: 9000,
    scoreBonus: 1,
    hint: '9 saniyə',
  },
  normal: {
    label: 'Orta',
    timeLimitMs: 6500,
    scoreBonus: 1.5,
    hint: '6.5 saniyə',
  },
  fast: {
    label: 'Sürətli',
    timeLimitMs: 4500,
    scoreBonus: 2,
    hint: '4.5 saniyə',
  },
};

export const SEMPIS_PHRASES: string[] = [
  'Bu gün səmpişəm!',
  'Səmpişəmsən, yoxsa yox?',
  'Bayaqdan səmpişəm deyirəm.',
  'Hamı səmpişəmə gedir!',
  'Yenə səmpişəm başladı.',
  'Əsl səmpişəm havasıdır.',
  'Səmpişəmin vaxtı gəldi!',
  'Gəl birlikdə səmpişəm olaq.',
  'Çayda da səmpişəm söhbəti var.',
  'Axşam böyük səmpişəm olacaq.',
  'Səmpişəm xəbərini eşitdin?',
  'Bu nə səmpişəm işdir?!',
  'Mən heç də səmpişəm deyiləm!',
  'Səmpişəmsiz bu gün keçməz.',
  'Kim yenə səmpişəm dedi?',
  'Deyəsən, sən lap səmpişəmsən.',
  'Səmpişəm planı hazırdır.',
  'Bu gün kefim çox səmpişəmdir.',
];

export const NORMAL_PHRASES: string[] = [
  'Bu gün hava çox gözəldir.',
  'Samovar qaynadı, çay süzüm?',
  'Səmimi danışıram, çay əladır.',
  'Axşama şam yeməyi bişirmişəm.',
  'Dünənki futbola baxdın?',
  'Sabah tezdən işə gedirəm.',
  'Pəncərəni bir az açarsan?',
  'Paxlava lap təzə çıxıb.',
  'Telefonumun şarjı bitir.',
  'Evə çatanda mənə yazarsan.',
  'Yeni mahnını eşitmisən?',
  'Bu şəhərdə yenə tıxac var.',
  'Bəs sən nə fikirləşirsən?',
  'Bu kitab çox maraqlı imiş.',
  'Mənə sadə limonlu çay ver.',
  'Məhəllədə hamı həyətə düşüb.',
];

export const DIALOGUE_POOL: DialogueEntry[] = [
  ...SEMPIS_PHRASES.map((text) => ({ text, isSempisem: true })),
  ...NORMAL_PHRASES.map((text) => ({ text, isSempisem: false })),
];

export const FREE_PRESETS: DialogueEntry[] = [
  { text: 'Mən bu gün səmpişəm!', isSempisem: true },
  { text: 'Sən də səmpişəmsən?', isSempisem: true },
  { text: 'Hamı səmpişəmə gedir!', isSempisem: true },
  { text: 'Yenə səmpişəm başladı.', isSempisem: true },
  { text: 'Samovar qaynadı, çay süzüm?', isSempisem: false },
  { text: 'Bu gün hava çox gözəldir.', isSempisem: false },
];

export function normalizeAzerbaijani(input: string): string {
  return input
    .toLocaleLowerCase('az-AZ')
    .replaceAll('ə', 'e')
    .replaceAll('ş', 's')
    .replaceAll('ç', 'c')
    .replaceAll('ğ', 'g')
    .replaceAll('ö', 'o')
    .replaceAll('ü', 'u')
    .replaceAll('ı', 'i')
    .replaceAll('i̇', 'i')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ');
}

export function detectSempisem(text: string): boolean {
  const norm = normalizeAzerbaijani(text);
  return /\bsempis\w*/.test(norm) || norm.includes('sempisem') || norm.includes('sempis');
}

export function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function pickDialoguePair(prevSpeakerId?: CharacterId): {
  speaker: Character;
  listener: Character;
} {
  const speakerPool = prevSpeakerId
    ? CHARACTERS.filter((c) => c.id !== prevSpeakerId)
    : CHARACTERS;
  const speaker = pickRandom(speakerPool);
  const listenerPool = CHARACTERS.filter((c) => c.id !== speaker.id);
  const listener = pickRandom(listenerPool);
  return { speaker, listener };
}

export function pickNextDialogue(recentTexts: string[]): DialogueEntry {
  const recentSet = new Set(recentTexts.slice(-6));
  const wantSempisem = Math.random() < 0.62;
  const source = wantSempisem ? SEMPIS_PHRASES : NORMAL_PHRASES;
  const candidates = source.filter((t) => !recentSet.has(t));
  const text = pickRandom(candidates.length > 0 ? candidates : source);
  return { text, isSempisem: wantSempisem };
}
