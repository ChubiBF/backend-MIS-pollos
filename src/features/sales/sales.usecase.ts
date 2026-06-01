/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/strict-boolean-expressions */
import { poolPromise } from '../../config/database'

export interface SaleInput {
  idVenta: number
  idProducto: number
  idSucursal: number
  idClienteKey: number
  idEmpleadoKey: number
  cantidadVendida: number
  montoTotal: number
  tiempoEsperaMinutos: number
}

export class SalesUseCase {
  async executeRegister (data: SaleInput): Promise<any> {
    const connection = await poolPromise
    const fechaActual = new Date()

    const anio = fechaActual.getFullYear()
    const mes = fechaActual.getMonth() + 1
    const dia = fechaActual.getDate()

    const idTiempo = parseInt(`${anio}${mes.toString().padStart(2, '0')}${dia.toString().padStart(2, '0')}`)
    const trimestre = Math.ceil(mes / 3)

    const fechaISOString = `${anio}-${mes.toString().padStart(2, '0')}-${dia.toString().padStart(2, '0')}`

    const getWeekNumber = (d: Date): number => {
      const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
      const dayNum = date.getUTCDay() ?? 7
      date.setUTCDate(date.getUTCDate() + 4 - dayNum)
      const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
      return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
    }
    const semana = getWeekNumber(fechaActual)

    const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
    const nombreDiaSemana = diasSemana[fechaActual.getDay()]

    return await new Promise((resolve, reject) => {
      const queryTiempo = `
        IF NOT EXISTS (SELECT 1 FROM Dim_Tiempo WHERE idTiempo = ?)
        BEGIN
          INSERT INTO Dim_Tiempo (idTiempo, Fecha, Anio, Trimestre, Mes, Semana, DiaSemana)
          VALUES (?, ?, ?, ?, ?, ?, ?);
        END
      `

      const paramsTiempo = [idTiempo, idTiempo, fechaISOString, anio, trimestre, mes, semana, nombreDiaSemana]

      connection.query(queryTiempo, paramsTiempo, (errTiempo: any) => {
        if (errTiempo) return reject(new Error(`Error en Dim_Tiempo: ${errTiempo.message}`))

        const queryHechos = `
          INSERT INTO Hechos_Ventas (idVenta, idTiempo, idProducto, idSucursal, idClienteKey, idEmpleadoKey, CantidadVendida, MontoTotal, TiempoEsperaMinutos)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
        `
        const paramsHechos = [
          data.idVenta,
          idTiempo,
          data.idProducto,
          data.idSucursal,
          data.idClienteKey,
          data.idEmpleadoKey,
          data.cantidadVendida,
          data.montoTotal,
          data.tiempoEsperaMinutos
        ]

        connection.query(queryHechos, paramsHechos, (errHechos: any) => {
          if (errHechos) return reject(new Error(`Error en Hechos_Ventas: ${errHechos.message}`))

          resolve({
            idVenta: data.idVenta,
            idTiempo,
            status: 'Data Warehouse sincronizado correctamente usando credenciales de Windows.'
          })
        })
      })
    })
  }

  async executeSeed (): Promise<string> {
    const connection = await poolPromise

    return await new Promise((resolve, reject) => {
      connection.query('INSERT INTO Dim_Categoria (NombreCategoria) VALUES (\'Combos\');', (err: any) => {
        if (err) return reject(err)

        connection.query('INSERT INTO Dim_Producto (idProducto, NombreProducto, PrecioUnitario, idCategoria) VALUES (1, \'Combo Copacabana 1 Pieza\', 45.00, 1);', (err: any) => {
          if (err) return reject(err)

          connection.query('INSERT INTO Dim_Ciudad (NombreCiudad) VALUES (\'La Paz\');', (err: any) => {
            if (err) return reject(err)

            connection.query('INSERT INTO Dim_Sucursal (idSucursal, NombreZona, idCiudad) VALUES (10, \'Central Av. Mariscal Santa Cruz\', 1);', (err: any) => {
              if (err) return reject(err)

              connection.query('INSERT INTO Dim_Cliente (CI_Natural, NombreCompleto, ZonaResidencia) VALUES (\'1234567\', \'Juan Pérez\', \'Miraflores\');', (err: any) => {
                if (err) return reject(err)

                connection.query('INSERT INTO Dim_Cargo (NombreCargo) VALUES (\'Cajero\');', (err: any) => {
                  if (err) return reject(err)

                  connection.query('INSERT INTO Dim_Empleado (CI_Empleado, NombreEmpleado, idCargo) VALUES (\'9876543\', \'Carlos Mendoza\', 1);', (err: any) => {
                    if (err) return reject(err)

                    resolve('🌱 Dimensiones base de Pollos Copacabana pobladas con éxito.')
                  })
                })
              })
            })
          })
        })
      })
    })
  }
}
