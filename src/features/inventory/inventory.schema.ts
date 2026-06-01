// src/features/inventory/inventory.schema.ts
import { z } from 'zod'

export const UpdateStockSchema = z.object({
  idSucursal: z.number({
    error: 'El id_suc (ID de Sucursal) es obligatorio'
  }).int().positive(),

  idInsumo: z.number({
    error: 'El id_insumo es obligatorio'
  }).int().positive(),

  cantidadDisponible: z.number({
    error: 'La cantidad disponible es obligatoria'
  }).int().nonnegative('La cantidad de insumos en stock no puede ser negativa') // Criterio 2
})
