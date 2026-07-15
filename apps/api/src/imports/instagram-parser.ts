const INSTAGRAM_HOSTS = new Set(['instagram.com', 'www.instagram.com', 'm.instagram.com']);
const INSTAGRAM_PATH = /^\/(p|reel|tv)\/([A-Za-z0-9_-]+)(?:\/|$)/;
const URL_PATTERN = /https?:\/\/[^\s<>"']+/gi;

const BOILERPLATE = [
  /instagram에서 이 게시물 보기/gi,
  /님이 공유한 게시물/gi,
  /게시물 보기/gi,
  /꼭 가보세요/gi,
  /꼭 가봐야 할/gi,
  /저장해두세요/gi,
  /추천합니다/gi,
  /핫플/gi,
];

const REGION_WORDS = /성수|안국|익선|도산|강남|홍대|연남|을지로|한남|잠실|부산|제주|서울|종로|용산|마포|해운대/;
const BRANCH_WORDS = /점|본점|지점|스토어|키친|카페|베이커리/;

export function normalizeInstagramUrl(raw: string): string | undefined {
  const candidate = raw.trim().replace(/[),.!?]+$/, '');
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return undefined;
  }

  const hostname = parsed.hostname.toLowerCase();
  const path = parsed.pathname.match(INSTAGRAM_PATH);
  if (parsed.protocol !== 'https:' || !INSTAGRAM_HOSTS.has(hostname) || !path) return undefined;
  return `https://www.instagram.com/${path[1]}/${path[2]}/`;
}

export function findInstagramUrl(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    if (!value) continue;
    const urls = value.match(URL_PATTERN) ?? [];
    for (const url of urls) {
      const normalized = normalizeInstagramUrl(url);
      if (normalized) return normalized;
    }
  }
  return undefined;
}

function cleanSharedText(text: string) {
  let cleaned = text.replace(URL_PATTERN, ' ');
  for (const phrase of BOILERPLATE) cleaned = cleaned.replace(phrase, ' ');
  return cleaned
    .replace(/#[\p{L}\p{N}_]+/gu, ' ')
    .replace(/@[A-Za-z0-9._]+/g, ' ')
    .replace(/[|•·]/g, '\n')
    .replace(/[^\S\r\n]+/g, ' ')
    .replace(/\s*\r?\n\s*/g, '\n')
    .trim();
}

function candidateScore(candidate: string) {
  let score = 0;
  if (REGION_WORDS.test(candidate)) score += 10;
  if (BRANCH_WORDS.test(candidate)) score += 8;
  if (candidate.length >= 4 && candidate.length <= 24) score += 6;
  if (/맛집|먹방|데이트|추천|리뷰|메뉴|분위기/.test(candidate)) score -= 8;
  if (/가보|먹어|좋아|예쁜|유명|완전|진짜/.test(candidate)) score -= 6;
  score -= Math.max(0, candidate.split(' ').length - 5) * 2;
  return score;
}

export function extractPlaceQueries(sharedText?: string): string[] {
  if (!sharedText) return [];
  const cleaned = cleanSharedText(sharedText);
  if (!cleaned) return [];

  const fragments = cleaned
    .split(/[\n.!?。]+/)
    .flatMap((line) => {
      const words = line.trim().split(/\s+/).filter(Boolean);
      if (words.length <= 5) return [line.trim()];
      const windows: string[] = [];
      for (let size = Math.min(5, words.length); size >= 2; size -= 1) {
        for (let start = 0; start + size <= words.length; start += 1) {
          windows.push(words.slice(start, start + size).join(' '));
        }
      }
      return windows;
    })
    .map((value) => value.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})]+$/gu, '').trim())
    .filter((value) => value.length >= 2 && value.length <= 40);

  const uniqueSet = new Set(fragments);
  for (const fragment of fragments) {
    if (/점$/.test(fragment)) uniqueSet.add(fragment.replace(/점$/, '').trim());
  }
  const unique = [...uniqueSet];
  return unique
    .map((value, index) => ({ value, index, score: candidateScore(value) }))
    .filter(({ score }) => score > -4)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, 3)
    .map(({ value }) => value);
}
