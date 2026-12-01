
import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env';

export interface AccessTokenPayload {
  sub: string;
  email: string;
}

export function generateAccessToken(
  payload: AccessTokenPayload
): string {
  const options: SignOptions = {
    subject: payload.sub,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    algorithm: 'HS256',
  };

  return jwt.sign(
    {
      email: payload.email,
    },
    env.JWT_SECRET,
    options
  );
}

export function verifyAccessToken(
  token: string
): AccessTokenPayload {
  const decoded = jwt.verify(
    token,
    env.JWT_SECRET,
    {
      algorithms: ['HS256'],
    }
  );

  if (
    typeof decoded === 'string' ||
    typeof decoded.sub !== 'string' ||
    typeof decoded.email !== 'string'
  ) {
    throw new Error('Invalid access token payload');
  }

  return {
    sub: decoded.sub,
    email: decoded.email,
  };
}
