import { badRequest } from '../common/api-error';

export function normalizePlaceQuery(input: unknown): string {
  if (typeof input !== 'string') {
    return badRequest('INVALID_QUERY', '장소 검색어를 입력해 주세요.');
  }

  const normalized = input
    .normalize('NFKC')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>`{}\[\]\\|^~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (normalized.length < 2 || normalized.length > 100) {
    return badRequest('INVALID_QUERY', '검색어는 2자 이상 100자 이하로 입력해 주세요.');
  }
  return normalized;
}
