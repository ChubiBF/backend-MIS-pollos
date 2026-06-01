// src/features/sales/sales.schema.ts
import { z } from 'zod'

export const CreateSaleSchema = z.object({
  idVenta: z.number({
    error: 'idVenta es obligatorio'
  }).int().positive('idVenta debe ser un código entero positivo'),

  idProducto: z.number({
    error: 'idProducto es obligatorio'
  }).int().positive(),

  idSucursal: z.number({
    error: 'idSucursal es obligatorio'
  }).int().positive(),

  idClienteKey: z.number({
    error: 'idClienteKey es obligatorio'
  }).int().positive(),

  idEmpleadoKey: z.number({
    error: 'idEmpleadoKey es obligatorio'
  }).int().positive(),

  cantidadVendida: z.number({
    error: 'cantidadVendida es obligatoria'
  }).int().min(1, 'La cantidad vendida debe ser al menos 1 unidad'),

  montoTotal: z.number({
    error: 'montoTotal es obligatorio'
  }).positive('El monto total de la venta debe ser mayor a cero '),

  tiempoEsperaMinutos: z.number({
    error: 'tiempoEsperaMinutos es obligatorio'
  }).int().nonnegative('El tiempo de espera no puede ser negativo')
})
