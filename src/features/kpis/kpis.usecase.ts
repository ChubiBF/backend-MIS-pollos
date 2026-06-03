import { poolPromise } from '../../config/database'

export interface MetaInput {
  idIndicador: number
  anio: number
  mes: number
  valorObjetivo: number
  umbralVerde: number
  umbralAmarillo: number
}

export class KpiUseCase {
  async setIndicatorGoal (data: MetaInput): Promise<any> {
    const connection = await poolPromise

    return await new Promise((resolve, reject) => {
      const checkIndicadorQuery = 'SELECT NombreIndicador FROM PollosCopacabana_CMI.dbo.Indicadores WHERE idIndicador = ?'

      connection.query(checkIndicadorQuery, [data.idIndicador], (errCheck: any, rows: any[]) => {
        if (errCheck) return reject(new Error(`Error al verificar catálogo de indicadores: ${errCheck.message}`))

        if (!rows || rows.length === 0) {
          return reject(new Error(`Violación de integridad: El indicador con ID ${data.idIndicador} no existe en el Cuadro de Mando Integral.`))
        }

        const nombreKpi = rows[0].NombreIndicador

        const upsertQuery = `
          IF EXISTS (SELECT 1 FROM PollosCopacabana_CMI.dbo.Metas_Indicadores WHERE idIndicador = ? AND Anio = ? AND Mes = ?)
          BEGIN
            UPDATE PollosCopacabana_CMI.dbo.Metas_Indicadores
            SET ValorObjetivo = ?, UmbralVerde = ?, UmbralAmarillo = ?
            WHERE idIndicador = ? AND Anio = ? AND Mes = ?;
          END
          ELSE
          BEGIN
            INSERT INTO PollosCopacabana_CMI.dbo.Metas_Indicadores 
            (idIndicador, Anio, Mes, ValorObjetivo, UmbralVerde, UmbralAmarillo)
            VALUES (?, ?, ?, ?, ?, ?);
          END
        `

        const params = [

          data.idIndicador, data.anio, data.mes,

          data.valorObjetivo, data.umbralVerde, data.umbralAmarillo, data.idIndicador, data.anio, data.mes,

          data.idIndicador, data.anio, data.mes, data.valorObjetivo, data.umbralVerde, data.umbralAmarillo
        ]

        connection.query(upsertQuery, params, (errUpsert: any) => {
          if (errUpsert) return reject(new Error(`Error al registrar la meta estratégica: ${errUpsert.message}`))

          resolve({
            kpi: nombreKpi,
            periodo: `${data.mes}/${data.anio}`,
            objetivoConfigurado: data.valorObjetivo,
            estado: 'Parámetros del semáforo actualizados correctamente para su evaluación en Power BI.'
          })
        })
      })
    })
  }

  async getIndicatorGoals (): Promise<any[]> {
    const connection = await poolPromise

    return await new Promise((resolve, reject) => {
      const query = `
        SELECT 
          m.idMeta, 
          i.NombreIndicador, 
          p.NombrePerspectiva, 
          m.Anio, 
          m.Mes, 
          m.ValorObjetivo, 
          m.UmbralVerde, 
          m.UmbralAmarillo
        FROM PollosCopacabana_CMI.dbo.Metas_Indicadores m
        JOIN PollosCopacabana_CMI.dbo.Indicadores i ON m.idIndicador = i.idIndicador
        JOIN PollosCopacabana_CMI.dbo.Perspectivas p ON i.idPerspectiva = p.idPerspectiva
        ORDER BY m.Anio DESC, m.Mes DESC;
      `

      connection.query(query, (err: any, rows: any[]) => {
        if (err) return reject(new Error(`Error al recuperar las metas: ${err.message}`))
        resolve(rows || [])
      })
    })
  }
}
