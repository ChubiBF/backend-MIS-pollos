import { poolPromise } from '../../config/database'

export interface StrategyInput {
  idIndicador: number
  nombreEstrategia: string
  descripcion: string
  fechaImplementacion: string
  responsable: string
}

export class StrategyUseCase {
  async registerStrategy (data: StrategyInput): Promise<any> {
    const connection = await poolPromise

    return await new Promise((resolve, reject) => {
      const checkKpiQuery = 'SELECT NombreIndicador FROM PollosCopacabana_CMI.dbo.Indicadores WHERE idIndicador = ?'

      connection.query(checkKpiQuery, [data.idIndicador], (errCheck: any, rows: any[]) => {
        if (errCheck) return reject(new Error(`Fallo al verificar el indicador: ${errCheck.message}`))

        if (!rows || rows.length === 0) {
          return reject(new Error('El indicador seleccionado no existe en el catálogo estratégico.'))
        }

        const nombreKpi = rows[0].NombreIndicador

        const insertQuery = `
          INSERT INTO PollosCopacabana_CMI.dbo.Estrategias_Mitigacion 
          (idIndicador, NombreEstrategia, Descripcion, FechaImplementacion, Responsable)
          VALUES (?, ?, ?, ?, ?);
        `
        const params = [
          data.idIndicador,
          data.nombreEstrategia,
          data.descripcion,
          data.fechaImplementacion,
          data.responsable
        ]

        connection.query(insertQuery, params, (errInsert: any) => {
          if (errInsert) return reject(new Error(`Error al guardar el plan de mitigación: ${errInsert.message}`))

          resolve({
            indicadorAfectado: nombreKpi,
            estrategia: data.nombreEstrategia,
            responsable: data.responsable,
            estado: 'Plan de acción registrado y vinculado al indicador crítico exitosamente.'
          })
        })
      })
    })
  }

  async getStrategies (): Promise<any[]> {
    const connection = await poolPromise

    return await new Promise((resolve, reject) => {
      const query = `
        SELECT 
          e.idEstrategia,
          i.NombreIndicador AS IndicadorCritico,
          e.NombreEstrategia,
          e.Descripcion,
          e.FechaImplementacion,
          e.Responsable
        FROM PollosCopacabana_CMI.dbo.Estrategias_Mitigacion e
        JOIN PollosCopacabana_CMI.dbo.Indicadores i ON e.idIndicador = i.idIndicador
        ORDER BY e.FechaImplementacion DESC;
      `

      connection.query(query, (err: any, rows: any[]) => {
        if (err) return reject(new Error(`Fallo al recuperar el historial de estrategias: ${err.message}`))
        resolve(rows || [])
      })
    })
  }
}
