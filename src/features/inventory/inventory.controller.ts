import { Request, Response } from 'express'
import { InventoryUseCase } from './inventory.usecase'

const inventoryUseCase = new InventoryUseCase()

export class InventoryController {
  static async updateStock (req: Request, res: Response): Promise<void> {
    try {
      const { idSucursal, idInsumo, cantidadDisponible } = req.body

      const result = await inventoryUseCase.updateBranchStock({
        idSucursal,
        idInsumo,
        cantidadDisponible
      })

      res.status(200).json({
        success: true,
        message: 'Inventario de insumos sincronizado correctamente.',
        data: result
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message
      })
    }
  }

  static async getStock (req: Request, res: Response): Promise<void> {
    try {
      const idSucursal = parseInt(req.params.idSucursal)
      if (isNaN(idSucursal)) {
        res.status(400).json({ success: false, error: 'El ID de sucursal debe ser numérico' })
        return
      }

      const stock = await inventoryUseCase.getStockByBranch(idSucursal)
      res.status(200).json({
        success: true,
        data: stock
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message
      })
    }
  }
}
