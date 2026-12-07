
import type { RequestHandler } from 'express';

import { registerUser } from './auth.service';
import type { RegisterInput } from './auth.schema';

import { loginUser } from './auth.service';
import type { LoginInput } from './auth.schema';

export const register: RequestHandler = async (req, res, next) => {
  try {
    const input = req.body as RegisterInput;

    const user = await registerUser(input);

    res.status(201).json({
      success: true,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const input = req.body as LoginInput;
    const result = await loginUser(input);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser: RequestHandler = (
  _req,
  res
) => {
  res.status(200).json({
    success: true,
    data: {
      user: res.locals.user,
    },
  });
};