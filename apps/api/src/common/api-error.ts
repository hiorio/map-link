import { HttpException, HttpStatus } from '@nestjs/common';

export function badRequest(code: string, message: string): never {
  throw new HttpException({ code, message }, HttpStatus.BAD_REQUEST);
}
