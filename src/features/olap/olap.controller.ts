import { Request, Response } from 'express'
import { OlapUseCase, OlapFilters } from './olap.usecase'

const olapUseCase = new OlapUseCase()

export class OlapController {
  static async sliceAndDice (req: Request, res: Response): Promise<void> {
    try {
      const agruparPor = req.query.agruparPor as string

      if (!agruparPor || !['mes', 'sucursal', 'categoria', 'ciudad'].includes(agruparPor)) {
        res.status(400).json({
          success: false,
          error: 'Parámetro agruparPor inválido o ausente. Use: mes, sucursal, categoria, ciudad.'
        })
        return
      }

      const filtros: OlapFilters = {
        agruparPor: agruparPor as any,
        anio: req.query.anio ? parseInt(req.query.anio as string) : undefined,
        mes: req.query.mes ? parseInt(req.query.mes as string) : undefined,
        idCiudad: req.query.idCiudad ? parseInt(req.query.idCiudad as string) : undefined,
        idCategoria: req.query.idCategoria ? parseInt(req.query.idCategoria as string) : undefined
      }

      const resultados = await olapUseCase.executeSliceAndDice(filtros)

      res.status(200).json({
        success: true,
        message: `Análisis OLAP agrupado por ${agruparPor} ejecutado exitosamente.`,
        data: resultados
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: `Fallo en el motor multidimensional: ${error.message}`
      })
    }
  }
}
