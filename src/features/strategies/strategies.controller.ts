import { Request, Response } from 'express'
import { StrategyUseCase } from './strategies.usecase'

const strategyUseCase = new StrategyUseCase()

export class StrategyController {
  static async register (req: Request, res: Response): Promise<void> {
    try {
      const { idIndicador, nombreEstrategia, descripcion, fechaImplementacion, responsable } = req.body

      const result = await strategyUseCase.registerStrategy({
        idIndicador,
        nombreEstrategia,
        descripcion,
        fechaImplementacion,
        responsable
      })

      res.status(201).json({
        success: true,
        message: 'Iniciativa de mitigación creada con éxito.',
        data: result
      })
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message
      })
    }
  }

  static async getAll (req: Request, res: Response): Promise<void> {
    try {
      const strategies = await strategyUseCase.getStrategies()

      res.status(200).json({
        success: true,
        data: strategies
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message
      })
    }
  }
}
