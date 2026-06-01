/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/strict-boolean-expressions */
import { poolPromise } from '../../config/database'

export interface StaffInput {
  ciEmpleado: string
  nombre: string
  cargo: string
  salario: number
  telefono?: string
  idSucursal: number
}

export class StaffUseCase {
  async registerStaff (data: StaffInput): Promise<any> {
    const connection = await poolPromise

    return await new Promise((resolve, reject) => {
      const query = `
        INSERT INTO PollosCopacabana_MIS.dbo.empleado (ci_empleado, nombre, cargo, salario, telefono, id_suc)
        VALUES (?, ?, ?, ?, ?, ?);
      `

      const params = [
        data.ciEmpleado,
        data.nombre,
        data.cargo,
        data.salario,
        data.telefono ?? null,
        data.idSucursal
      ]

      connection.query(query, params, (err: any) => {
        if (err) {
          return reject(new Error(`Error al registrar el personal en la base de datos: ${err.message}`))
        }

        resolve({
          ciEmpleado: data.ciEmpleado,
          nombre: data.nombre,
          cargo: data.cargo,
          idSucursal: data.idSucursal,
          status: 'Perfil de empleado creado de manera exitosa en la sucursal.'
        })
      })
    })
  }
}
