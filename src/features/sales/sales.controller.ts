import { Request, Response } from 'express'
import { SalesUseCase } from './sales.usecase'

const salesUseCase = new SalesUseCase()

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export class SalesController {
  static async create (req: Request, res: Response): Promise<void> {
    try {
      const {
        idVenta,
        idProducto,
        idSucursal,
        idClienteKey,
        idEmpleadoKey,
        cantidadVendida,
        montoTotal,
        tiempoEsperaMinutos
      } = req.body //

      const result = await salesUseCase.executeRegister({
        idVenta,
        idProducto,
        idSucursal,
        idClienteKey,
        idEmpleadoKey,
        cantidadVendida,
        montoTotal,
        tiempoEsperaMinutos
      }) //

      res.status(201).json({
        success: true,
        message: 'Métrica consolidada con éxito en las tablas analíticas del DW.',
        data: result
      })
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message
      })
    }
  }

  static async seed (req: Request, res: Response): Promise<void> {
    try {
      const message = await salesUseCase.executeSeed()
      res.status(200).json({
        success: true,
        message
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: `Error al poblar dimensiones: ${error.message}`
      })
    }
  }
}
