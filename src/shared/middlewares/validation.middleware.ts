// src/shared/middlewares/validation.middleware.ts
import { Request, Response, NextFunction } from 'express'
import { ZodObject, ZodError } from 'zod'

export const validateBody = (schema: ZodObject) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validamos y limpiamos el cuerpo de la petición
      req.body = await schema.parseAsync(req.body)
      next()
    } catch (error: any) {
      // Cambiamos la validación por una comprobación de propiedad interna de Zod (issues o errors)
      if (error && (error instanceof ZodError || error.issues !== undefined)) {
        res.status(400).json({
          success: false,
          error: 'Error de validación en los datos de entrada',
          details: error.issues.map((issue: any) => ({
            campo: issue.path.join('.'),
            mensaje: issue.message
          }))
        })
        return
      }

      // Si es un error del sistema o de otra índole, no rompemos el flujo
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        details: error?.message ?? 'Error desconocido'
      })
    }
  }
}
