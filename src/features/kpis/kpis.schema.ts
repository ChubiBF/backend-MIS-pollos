import { z } from 'zod'

export const SetMetaSchema = z.object({
  idIndicador: z.number({
    error: 'El ID del Indicador es obligatorio.'
  }).int().positive(),

  anio: z.number({
    error: 'El año de la meta es obligatorio.'
  }).int().min(2020, 'El año debe ser válido para el análisis corporativo.'),

  mes: z.number({
    error: 'El mes de la meta es obligatorio.'
  }).int().min(1).max(12, 'El mes debe estar entre 1 y 12.'),

  valorObjetivo: z.number({
    error: 'El valor objetivo (Meta) es obligatorio.'
  }).positive('El valor objetivo debe ser estrictamente mayor a cero.'),

  umbralVerde: z.number({
    error: 'El límite óptimo (Umbral Verde) es obligatorio.'
  }).positive('El umbral verde debe ser estrictamente mayor a cero.'),

  umbralAmarillo: z.number({
    error: 'El límite de alerta (Umbral Amarillo) es obligatorio.'
  }).positive('El umbral amarillo debe ser estrictamente mayor a cero.')
})
