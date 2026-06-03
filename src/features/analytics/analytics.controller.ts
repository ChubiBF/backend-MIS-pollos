import { Request, Response } from 'express'
import { AnalyticsUseCase } from './analytics.usecase'

const analyticsUseCase = new AnalyticsUseCase()

export class AnalyticsController {
  static async getDashboard (req: Request, res: Response): Promise<void> {
    try {
      const anio = parseInt(req.query.anio as string) || new Date().getFullYear()
      const mes = parseInt(req.query.mes as string) || (new Date().getMonth() + 1)

      if (isNaN(anio) || isNaN(mes) || mes < 1 || mes > 12) {
        res.status(400).json({
          success: false,
          error: 'Parámetros de fecha inválidos. Debe enviar ?anio=YYYY&mes=MM'
        })
        return
      }

      const dashboardData = await analyticsUseCase.getDashboardMetrics(anio, mes)

      res.status(200).json({
        success: true,
        message: 'Métricas del Cuadro de Mando Integral calculadas exitosamente.',
        data: dashboardData
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: `Fallo en el motor analítico: ${error.message}`
      })
    }
  }
}
