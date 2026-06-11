import { Request, Response, NextFunction } from 'express';
import { ZodType, ZodError } from 'zod';

interface ValidationSchemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

/**
 * Request validation middleware factory.
 *
 * Generated routes use this to validate body / params / query against zod
 * schemas. On failure it returns a consistent error shape:
 *
 *   { "message": "Validation failed", "issues": [...] }
 *
 * Parsed (and coerced) values replace req.body / req.params / req.query so
 * handlers receive typed, sanitised input.
 */
function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) req.params = schemas.params.parse(req.params) as typeof req.params;
      if (schemas.query) Object.assign(req.query, schemas.query.parse(req.query));
      if (schemas.body) req.body = schemas.body.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: 'Validation failed', issues: error.issues });
        return;
      }
      next(error);
    }
  };
}

export default validate;
