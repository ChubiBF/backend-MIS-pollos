// src/features/strategies/strategies.schema.ts
import { z } from 'zod'

export const CreateStrategySchema = z.object({
  idIndicador: z.number({
    error: 'El ID del Indicador afectado es obligatorio.'
  }).int().positive(),

  nombreEstrategia: z.string({
    error: 'El nombre de la estrategia es obligatorio.'
  }).min(5, 'El nombre debe ser lo suficientemente descriptivo (mínimo 5 caracteres).'),

  descripcion: z.string({
    error: 'La justificación de la estrategia es obligatoria.'
  }).min(10, 'Debe detallar claramente en qué consiste el plan de acción (mínimo 10 caracteres).'),

  fechaImplementacion: z.string({
    error: 'La fecha de implementación es obligatoria.'
  }).regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe respetar el formato corporativo YYYY-MM-DD.'),

  responsable: z.string({
    error: 'Debe asignar un ejecutivo o área responsable.'
  }).min(3, 'El nombre del responsable no es válido.')
})
