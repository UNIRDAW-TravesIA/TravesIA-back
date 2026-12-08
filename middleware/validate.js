import { z } from 'zod';

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body ?? {});

    if (!parsed.success) {
      return res.status(400).json({
        error: 'Datos inválidos',
        detalles: z.flattenError(parsed.error).fieldErrors,
      });
    }

    req.body = parsed.data;
    next();
  };
}
