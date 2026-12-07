import type { RequestHandler } from 'express';

import { verifyAccessToken } from '../utils/jwt';
import { AppError } from '../utils/app-error';

export const authenticate: RequestHandler = (
  req,
  res,
  next
) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401);
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      throw new AppError('Authentication required', 401);
    }

    const payload = verifyAccessToken(token);

    res.locals.user = {
    id: payload.sub,
    email: payload.email,
    } satisfies NonNullable<typeof res.locals.user>;

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    return next(new AppError('Invalid or expired access token', 401));
  }
};