// src/features/analytics/analytics.usecase.ts
import { poolPromise } from '../../config/database'

export class AnalyticsUseCase {
  async getDashboardMetrics (anio: number, mes: number): Promise<any> {
    const connection = await poolPromise

    return await new Promise((resolve, reject) => {
      // 1. Obtener todas las metas configuradas para el periodo solicitado
      const getMetasQuery = `
        SELECT 
          m.idMeta,
          i.idIndicador,
          i.NombreIndicador,
          p.NombrePerspectiva,
          i.UnidadMedida,
          m.ValorObjetivo,
          m.UmbralVerde,
          m.UmbralAmarillo
        FROM PollosCopacabana_CMI.dbo.Metas_Indicadores m
        JOIN PollosCopacabana_CMI.dbo.Indicadores i ON m.idIndicador = i.idIndicador
        JOIN PollosCopacabana_CMI.dbo.Perspectivas p ON i.idPerspectiva = p.idPerspectiva
        WHERE m.Anio = ? AND m.Mes = ?
      `

      connection.query(getMetasQuery, [anio, mes], async (errMetas: any, metas: any[]) => {
        if (errMetas) return reject(new Error(`Error al leer las metas del CMI: ${errMetas.message}`))

        if (!metas || metas.length === 0) {
          return resolve({
            periodo: `${mes}/${anio}`,
            mensaje: 'No hay metas configuradas para este periodo.',
            indicadores: []
          })
        }

        const resultadosTablero = []

        // 2. Por cada meta, calculamos la realidad cruzando con el Data Warehouse
        for (const meta of metas) {
          let valorReal = 0

          try {
            // Mapeo dinámico de consultas OLAP según el indicador
            // (Para la tesis, mapeamos los IDs o Nombres a las métricas de Hechos_Ventas)
            if (meta.NombreIndicador.includes('Ingresos') || meta.NombreIndicador.includes('Ventas')) {
              // Ejemplo Financiero: Suma de Monto Total
              const queryRealidad = `
                SELECT SUM(MontoTotal) as Total
                FROM PollosCopacabana_DW.dbo.Hechos_Ventas h
                JOIN PollosCopacabana_DW.dbo.Dim_Tiempo t ON h.idTiempo = t.idTiempo
                WHERE t.Anio = ? AND t.Mes = ?
              `
              const rows = await this.ejecutarQuery(connection, queryRealidad, [anio, mes])
              valorReal = rows[0]?.Total || 0
            } else if (meta.NombreIndicador.includes('Espera') || meta.NombreIndicador.includes('Tiempo')) {
              // Ejemplo Procesos Internos: Promedio de Tiempo de Espera
              const queryRealidad = `
                SELECT AVG(TiempoEsperaMinutos) as Promedio
                FROM PollosCopacabana_DW.dbo.Hechos_Ventas h
                JOIN PollosCopacabana_DW.dbo.Dim_Tiempo t ON h.idTiempo = t.idTiempo
                WHERE t.Anio = ? AND t.Mes = ?
              `
              const rows = await this.ejecutarQuery(connection, queryRealidad, [anio, mes])
              valorReal = rows[0]?.Promedio || 0
            }
            // *Nota: Si agregas más indicadores en SSMS, añades el cálculo aquí

            // 3. Evaluar el Semáforo (Regla de Negocio del CMI)
            // Asumimos que "mayor es mejor" para ingresos, y "menor es mejor" para tiempos.
            // Para simplificar la lógica general de la tesis, usaremos la lógica estándar:
            let estadoSemaforo = 'Rojo'

            // Lógica inversa para tiempos de espera (donde menos es mejor)
            if (meta.NombreIndicador.includes('Espera') || meta.NombreIndicador.includes('Tiempo')) {
              if (valorReal <= meta.UmbralVerde) estadoSemaforo = 'Verde'
              else if (valorReal <= meta.UmbralAmarillo) estadoSemaforo = 'Amarillo'
            } else {
              // Lógica normal (ej. Ingresos, donde más es mejor)
              if (valorReal >= meta.UmbralVerde) estadoSemaforo = 'Verde'
              else if (valorReal >= meta.UmbralAmarillo) estadoSemaforo = 'Amarillo'
            }

            // Calculamos porcentaje de cumplimiento
            let cumplimiento = 0
            if (meta.ValorObjetivo > 0) {
              cumplimiento = (valorReal / meta.ValorObjetivo) * 100
            }

            resultadosTablero.push({
              perspectiva: meta.NombrePerspectiva,
              indicador: meta.NombreIndicador,
              unidad: meta.UnidadMedida,
              meta: meta.ValorObjetivo,
              realidad: valorReal,
              porcentajeCumplimiento: parseFloat(cumplimiento.toFixed(2)),
              estado: estadoSemaforo
            })
          } catch (errCalc: any) {
            return reject(new Error(`Error calculando el indicador ${meta.NombreIndicador}: ${errCalc.message}`))
          }
        }

        resolve({
          periodo: `${mes}/${anio}`,
          indicadores: resultadosTablero
        })
      })
    })
  }

  // Helper para convertir callbacks de base de datos a Promesas puras
  private async ejecutarQuery (connection: any, query: string, params: any[]): Promise<any[]> {
    return await new Promise((resolve, reject) => {
      connection.query(query, params, (err: any, rows: any[]) => {
        if (err) reject(err)
        else resolve(rows || [])
      })
    })
  }
}
