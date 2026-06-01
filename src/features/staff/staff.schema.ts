import { z } from 'zod'

export const CreateStaffSchema = z.object({
  ciEmpleado: z.string({
    error: 'El CI del empleado es obligatorio'
  }).min(5, 'El CI debe tener al menos 5 caracteres'),

  nombre: z.string({
    error: 'El nombre completo es obligatorio'
  }).min(3, 'El nombre debe tener al menos 3 caracteres'),

  cargo: z.string({
    error: 'El cargo es obligatorio'
  }).min(2, 'El cargo debe estar especificado'),

  salario: z.number({
    error: 'El salario es obligatorio'
  }).positive('El salario debe ser una cantidad estrictamente mayor a cero'), // Criterio de aceptación 3

  telefono: z.string().optional(),

  idSucursal: z.number({
    error: 'El ID de sucursal es obligatorio'
  }).int().positive()
})
