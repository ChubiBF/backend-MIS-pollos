import { Request, Response } from 'express'
import { StaffUseCase } from './staff.usecase'

const staffUseCase = new StaffUseCase()

export class StaffController {
  static async create (req: Request, res: Response): Promise<void> {
    try {
      const { ciEmpleado, nombre, cargo, salario, telefono, idSucursal } = req.body

      const result = await staffUseCase.registerStaff({
        ciEmpleado,
        nombre,
        cargo,
        salario,
        telefono,
        idSucursal
      })

      res.status(201).json({
        success: true,
        message: 'Personal contratado y asignado de forma inmediata.',
        data: result
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message
      })
    }
  }
}
