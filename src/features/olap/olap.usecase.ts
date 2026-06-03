import { poolPromise } from '../../config/database'

export interface OlapFilters {
  agruparPor: 'mes' | 'sucursal' | 'categoria' | 'ciudad'
  anio?: number
  mes?: number
  idCiudad?: number
  idCategoria?: number
}

export class OlapUseCase {
  async executeSliceAndDice (filtros: OlapFilters): Promise<any[]> {
    const connection = await poolPromise

    return await new Promise((resolve, reject) => {
      let selectAgrupador = ''
      let groupByClause = ''

      switch (filtros.agruparPor) {
        case 'mes':
          selectAgrupador = 't.Mes AS EjeAnalitico'
          groupByClause = 't.Mes'
          break
        case 'sucursal':
          selectAgrupador = 's.NombreZona AS EjeAnalitico'
          groupByClause = 's.NombreZona'
          break
        case 'categoria':
          selectAgrupador = 'cat.NombreCategoria AS EjeAnalitico'
          groupByClause = 'cat.NombreCategoria'
          break
        case 'ciudad':
          selectAgrupador = 'c.NombreCiudad AS EjeAnalitico'
          groupByClause = 'c.NombreCiudad'
          break
        default:
          return reject(new Error('Dimensión de agrupación no válida. Opciones: mes, sucursal, categoria, ciudad.'))
      }

      let query = `
        SELECT 
          ${selectAgrupador},
          SUM(h.CantidadVendida) AS TotalVolumen,
          SUM(h.MontoTotal) AS TotalIngresos,
          AVG(h.TiempoEsperaMinutos) AS TiempoEsperaPromedio
        FROM PollosCopacabana_DW.dbo.Hechos_Ventas h
        JOIN PollosCopacabana_DW.dbo.Dim_Tiempo t ON h.idTiempo = t.idTiempo
        JOIN PollosCopacabana_DW.dbo.Dim_Sucursal s ON h.idSucursal = s.idSucursal
        JOIN PollosCopacabana_DW.dbo.Dim_Ciudad c ON s.idCiudad = c.idCiudad
        JOIN PollosCopacabana_DW.dbo.Dim_Producto p ON h.idProducto = p.idProducto
        JOIN PollosCopacabana_DW.dbo.Dim_Categoria cat ON p.idCategoria = cat.idCategoria
        WHERE 1=1
      `

      const params: any[] = []

      if (filtros.anio) {
        query += ' AND t.Anio = ?'
        params.push(filtros.anio)
      }
      if (filtros.mes) {
        query += ' AND t.Mes = ?'
        params.push(filtros.mes)
      }
      if (filtros.idCiudad) {
        query += ' AND c.idCiudad = ?'
        params.push(filtros.idCiudad)
      }
      if (filtros.idCategoria) {
        query += ' AND cat.idCategoria = ?'
        params.push(filtros.idCategoria)
      }

      query += `
        GROUP BY ${groupByClause}
        ORDER BY TotalIngresos DESC
      `

      connection.query(query, params, (err: any, rows: any[]) => {
        if (err) return reject(new Error(`Error en el motor OLAP: ${err.message}`))
        resolve(rows || [])
      })
    })
  }
}
