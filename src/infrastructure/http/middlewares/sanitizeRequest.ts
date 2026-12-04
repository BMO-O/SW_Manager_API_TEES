import type { RequestHandler } from 'express';
import mongoSanitize from 'express-mongo-sanitize';

function invalid(value: unknown): boolean {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const data = value as Record<string, unknown> | unknown[];

  if (mongoSanitize.has(data)) {
    return true;
  }

  return Object.entries(data).some(
    ([key, child]) =>
      ['__proto__', 'prototype', 'constructor'].includes(key) ||
      (typeof child === 'string' && key !== 'senha' && /[<>]/.test(child)) ||
      invalid(child),
  );
}

export const sanitizeRequest: RequestHandler = (req, res, next) => {
  if (invalid(req.body) || invalid(req.query)) {
    res.status(400).json({
      status: 'error',
      message: 'Entrada não permitida.',
    });

    return;
  }

  next();
};
