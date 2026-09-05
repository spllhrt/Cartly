import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  userId: string;
}

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  use(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const userId = req.headers['user-id'];
    
    if (!userId || typeof userId !== 'string') {
      throw new UnauthorizedException('Missing or invalid User-Id header');
    }
    
    req.userId = userId;
    next();
  }
}
