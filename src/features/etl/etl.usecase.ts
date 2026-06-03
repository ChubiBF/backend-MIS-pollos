import { poolPromise } from '../../config/database'

export class EtlUseCase {
  async runHistoricalLoad (): Promise<{ extracted: number, loaded: number, status: string }> {
    const connection = await poolPromise

    return await new Promise(async (resolve, reject) => {
      try {
        const syncDimensionsQuery = `
          -- 1. Jerarquía Externa: Ciudad[cite: 1]
          INSERT INTO PollosCopacabana_DW.dbo.Dim_Ciudad (NombreCiudad)
          SELECT DISTINCT ciudad FROM PollosCopacabana_MIS.dbo.sucursal
          WHERE ciudad NOT IN (SELECT NombreCiudad FROM PollosCopacabana_DW.dbo.Dim_Ciudad);

          -- 2. Dimensión Base: Sucursal[cite: 1]
          INSERT INTO PollosCopacabana_DW.dbo.Dim_Sucursal (idSucursal, NombreZona, idCiudad)
          SELECT s.id_suc, s.zona, c.idCiudad
          FROM PollosCopacabana_MIS.dbo.sucursal s
          JOIN PollosCopacabana_DW.dbo.Dim_Ciudad c ON s.ciudad = c.NombreCiudad
          WHERE s.id_suc NOT IN (SELECT idSucursal FROM PollosCopacabana_DW.dbo.Dim_Sucursal);

          -- 3. Jerarquía Externa: Categoría[cite: 1]
          INSERT INTO PollosCopacabana_DW.dbo.Dim_Categoria (NombreCategoria)
          SELECT DISTINCT categoria FROM PollosCopacabana_MIS.dbo.producto
          WHERE categoria NOT IN (SELECT NombreCategoria FROM PollosCopacabana_DW.dbo.Dim_Categoria);

          -- 4. Dimensión Base: Producto[cite: 1]
          INSERT INTO PollosCopacabana_DW.dbo.Dim_Producto (idProducto, NombreProducto, PrecioUnitario, idCategoria)
          SELECT p.id_producto, p.nombre_item, p.precio, cat.idCategoria
          FROM PollosCopacabana_MIS.dbo.producto p
          JOIN PollosCopacabana_DW.dbo.Dim_Categoria cat ON p.categoria = cat.NombreCategoria
          WHERE p.id_producto NOT IN (SELECT idProducto FROM PollosCopacabana_DW.dbo.Dim_Producto);

          -- 5. Dimensión Plana: Cliente[cite: 1]
          INSERT INTO PollosCopacabana_DW.dbo.Dim_Cliente (CI_Natural, NombreCompleto, ZonaResidencia)
          SELECT ci, nombre, zona FROM PollosCopacabana_MIS.dbo.cliente
          WHERE ci NOT IN (SELECT CI_Natural FROM PollosCopacabana_DW.dbo.Dim_Cliente);

          -- 6. Jerarquía Externa: Cargo[cite: 1]
          INSERT INTO PollosCopacabana_DW.dbo.Dim_Cargo (NombreCargo)
          SELECT DISTINCT cargo FROM PollosCopacabana_MIS.dbo.empleado
          WHERE cargo NOT IN (SELECT NombreCargo FROM PollosCopacabana_DW.dbo.Dim_Cargo);

          -- 7. Dimensión Base: Empleado[cite: 1]
          INSERT INTO PollosCopacabana_DW.dbo.Dim_Empleado (CI_Empleado, NombreEmpleado, idCargo)
          SELECT e.ci_empleado, e.nombre, car.idCargo
          FROM PollosCopacabana_MIS.dbo.empleado e
          JOIN PollosCopacabana_DW.dbo.Dim_Cargo car ON e.cargo = car.NombreCargo
          WHERE e.ci_empleado NOT IN (SELECT CI_Empleado FROM PollosCopacabana_DW.dbo.Dim_Empleado);
        `

        await new Promise<void>((resSync, rejSync) => {
          connection.query(syncDimensionsQuery, (errDim) => {
            if (errDim) return rejSync(new Error(`Error estructurando Copo de Nieve: ${errDim.message}`))
            resSync()
          })
        })

        const queryExtract = `
          SELECT 
            v.id_venta, 
            v.fecha_hora, 
            dv.id_producto, 
            v.id_suc, 
            c.idClienteKey, 
            e.idEmpleadoKey, 
            dv.cantidad, 
            (p.precio * dv.cantidad) AS monto_total_producto, 
            CAST(v.tiempo_espera AS INT) AS tiempo_espera
          FROM PollosCopacabana_MIS.dbo.venta v
          JOIN PollosCopacabana_MIS.dbo.detalle_venta dv ON v.id_venta = dv.id_venta
          JOIN PollosCopacabana_MIS.dbo.producto p ON dv.id_producto = p.id_producto
          JOIN PollosCopacabana_DW.dbo.Dim_Cliente c ON v.ci_cliente = c.CI_Natural
          JOIN PollosCopacabana_DW.dbo.Dim_Empleado e ON v.ci_empleado = e.CI_Empleado
        `

        connection.query(queryExtract, async (err, rows: any[]) => {
          if (err) return reject(new Error(`Fallo en la extracción del historial MIS: ${err.message}`))

          let loadedCount = 0
          const extractedCount = rows.length

          if (extractedCount === 0) {
            return resolve({ extracted: 0, loaded: 0, status: 'No hay transacciones nuevas para integrar en el DW.' })
          }

          for (const row of rows) {
            const dateObj = new Date(row.fecha_hora)

            const anio = dateObj.getFullYear()
            const mes = dateObj.getMonth() + 1
            const dia = dateObj.getDate()
            const idTiempo = parseInt(`${anio}${mes.toString().padStart(2, '0')}${dia.toString().padStart(2, '0')}`)
            const trimestre = Math.ceil(mes / 3)

            const inicioAnio = new Date(anio, 0, 1)
            const dias = Math.floor((dateObj.getTime() - inicioAnio.getTime()) / (24 * 60 * 60 * 1000))
            const semana = Math.ceil((dias + inicioAnio.getDay() + 1) / 7)

            const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
            const nombreDia = diasSemana[dateObj.getDay()]
            const fechaSoloString = `${anio}-${mes.toString().padStart(2, '0')}-${dia.toString().padStart(2, '0')}`

            const queryTiempo = `
              IF NOT EXISTS (SELECT 1 FROM PollosCopacabana_DW.dbo.Dim_Tiempo WHERE idTiempo = ?)
              BEGIN
                INSERT INTO PollosCopacabana_DW.dbo.Dim_Tiempo (idTiempo, Fecha, Anio, Trimestre, Mes, Semana, DiaSemana)
                VALUES (?, ?, ?, ?, ?, ?, ?);
              END
            `
            await new Promise<void>((resT, rejT) => {
              connection.query(queryTiempo, [idTiempo, idTiempo, fechaSoloString, anio, trimestre, mes, semana, nombreDia], (errT) => {
                if (errT) return rejT(errT)
                resT()
              })
            })

            const queryHecho = `
              IF NOT EXISTS (SELECT 1 FROM PollosCopacabana_DW.dbo.Hechos_Ventas WHERE idVenta = ? AND idProducto = ?)
              BEGIN
                INSERT INTO PollosCopacabana_DW.dbo.Hechos_Ventas 
                (idVenta, idTiempo, idProducto, idSucursal, idClienteKey, idEmpleadoKey, CantidadVendida, MontoTotal, TiempoEsperaMinutos)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
              END
            `
            const paramsHechos = [
              row.id_venta, row.id_producto,
              row.id_venta, idTiempo, row.id_producto, row.id_suc, row.idClienteKey, row.idEmpleadoKey, row.cantidad, row.monto_total_producto, row.tiempo_espera
            ]

            await new Promise<void>((resH, rejH) => {
              connection.query(queryHecho, paramsHechos, (errH) => {
                if (errH) return rejH(errH)
                loadedCount++
                resH()
              })
            })
          }

          resolve({
            extracted: extractedCount,
            loaded: loadedCount,
            status: 'Proceso de Ingesta OLAP finalizado. Tabla de Hechos actualizada.'
          })
        })
      } catch (pipelineError: any) {
        reject(new Error(`Falla crítica en el Pipeline ETL: ${pipelineError.message}`))
      }
    })
  }
}
