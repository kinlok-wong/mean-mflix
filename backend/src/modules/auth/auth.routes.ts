
import { Router } from 'express';

import { register, login } from './auth.controller';
import { registerSchema, loginSchema } from './auth.schema';

import {
  requireJson,
  validateBody,
} from '../../middlewares/validate.middleware';

const router = Router();

router.post(
  '/register',
  requireJson,
  validateBody(registerSchema),
  register
);

router.post(
  '/login',
  requireJson,
  validateBody(loginSchema),
  login
);

export default router;
