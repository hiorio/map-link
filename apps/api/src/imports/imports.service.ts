import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { extractPlaceQueries, findInstagramUrl, normalizeInstagramUrl } from './instagram-parser';

const ResolveRequestSchema = z.object({
  url: z.string().max(2_048).optional(),
  sharedText: z.string().max(5_000).optional(),
}).refine((value) => Boolean(value.url || value.sharedText), '공유 데이터가 없습니다.');

@Injectable()
export class ImportsService {
  resolve(input: unknown) {
    const parsed = ResolveRequestSchema.safeParse(input);
    if (!parsed.success) {
      return {
        sourceUrl: undefined,
        status: 'NEEDS_USER_INPUT' as const,
        queries: [],
        errorCode: 'INVALID_SHARE_DATA',
      };
    }

    const { url, sharedText } = parsed.data;
    const sourceUrl = url ? normalizeInstagramUrl(url) ?? findInstagramUrl(url, sharedText) : findInstagramUrl(sharedText);
    const queries = extractPlaceQueries(sharedText);
    return {
      sourceUrl,
      status: queries.length > 0 ? 'QUERY_EXTRACTED' as const : 'NEEDS_USER_INPUT' as const,
      queries,
      ...(!sourceUrl && url ? { errorCode: 'INVALID_INSTAGRAM_URL' } : {}),
    };
  }
}
