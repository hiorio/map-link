import { HttpException, HttpStatus, Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

type Bucket = { count: number; resetAt: number };

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  private readonly buckets = new Map<string, Bucket>();
  private readonly windowMs = 60_000;
  private readonly maxRequests = 60;

  use(request: Request, response: Response, next: NextFunction) {
    const now = Date.now();
    const key = request.ip || request.socket.remoteAddress || 'unknown';
    const current = this.buckets.get(key);
    const bucket = !current || current.resetAt <= now
      ? { count: 0, resetAt: now + this.windowMs }
      : current;

    bucket.count += 1;
    this.buckets.set(key, bucket);
    response.setHeader('X-RateLimit-Limit', String(this.maxRequests));
    response.setHeader('X-RateLimit-Remaining', String(Math.max(0, this.maxRequests - bucket.count)));

    if (bucket.count > this.maxRequests) {
      throw new HttpException(
        { code: 'API_LIMITED', message: '잠시 후 다시 시도해 주세요.' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (this.buckets.size > 1_000) {
      for (const [bucketKey, value] of this.buckets) {
        if (value.resetAt <= now) this.buckets.delete(bucketKey);
      }
    }
    next();
  }
}
