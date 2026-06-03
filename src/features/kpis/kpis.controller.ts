import { Request, Response } from 'express'
import { KpiUseCase } from './kpis.usecase'

const kpiUseCase = new KpiUseCase()

export class KpiController {
  static async setGoal (req: Request, res: Response): Promise<void> {
    try {
      const { idIndicador, anio, mes, valorObjetivo, umbralVerde, umbralAmarillo } = req.body

      const result = await kpiUseCase.setIndicatorGoal({
        idIndicador,
        anio,
        mes,
        valorObjetivo,
        umbralVerde,
        umbralAmarillo
      })

      res.status(200).json({
        success: true,
        message: 'Meta estratégica registrada exitosamente.',
        data: result
      })
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message
      })
    }
  }

  static async getGoals (req: Request, res: Response): Promise<void> {
    try {
      const goals = await kpiUseCase.getIndicatorGoals()
      res.status(200).json({
        success: true,
        data: goals
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message
      })
    }
  }
}
