import { Request, Response } from 'express'
import { EtlUseCase } from './etl.usecase'

const etlUseCase = new EtlUseCase()

export class EtlController {
  static async executeLoad (req: Request, res: Response): Promise<void> {
    try {
      const metrics = await etlUseCase.runHistoricalLoad()

      res.status(200).json({
        success: true,
        message: 'Pipeline de consolidación del Data Warehouse ejecutado.',
        data: metrics
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message
      })
    }
  }
}
