/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/strict-boolean-expressions */
import { poolPromise } from '../../config/database'

export interface StockInput {
  idSucursal: number
  idInsumo: number
  cantidadDisponible: number
}

export class InventoryUseCase {
  async updateBranchStock (data: StockInput): Promise<any> {
    const connection = await poolPromise

    return await new Promise((resolve, reject) => {
      const query = `
        MERGE PollosCopacabana_MIS.dbo.stock_sucursal AS target
        USING (SELECT ? AS id_suc, ? AS id_insumo) AS source
        ON (target.id_suc = source.id_suc AND target.id_insumo = source.id_insumo)
        WHEN MATCHED THEN
          UPDATE SET cantidad_disponible = ?
        WHEN NOT MATCHED THEN
          INSERT (id_suc, id_insumo, cantidad_disponible)
          VALUES (source.id_suc, source.id_insumo, ?);
      `

      const params = [
        data.idSucursal,
        data.idInsumo,
        data.cantidadDisponible,
        data.cantidadDisponible
      ]

      connection.query(query, params, (err: any) => {
        if (err) return reject(new Error(`Error al actualizar inventario: ${err.message}`))

        resolve({
          idSucursal: data.idSucursal,
          idInsumo: data.idInsumo,
          cantidadDisponible: data.cantidadDisponible,
          status: 'Stock de sucursal actualizado con éxito en la base transaccional.'
        })
      })
    })
  }

  async getStockByBranch (idSucursal: number): Promise<any[]> {
    const connection = await poolPromise

    return await new Promise((resolve, reject) => {
      const query = `
        SELECT s.id_suc, s.id_insumo, i.nombre, s.cantidad_disponible, i.unidad_medida
        FROM PollosCopacabana_MIS.dbo.stock_sucursal s
        INNER JOIN PollosCopacabana_MIS.dbo.insumo i ON s.id_insumo = i.id_insumo
        WHERE s.id_suc = ?
      `

      connection.query(query, [idSucursal], (err: any, results: any[]) => {
        if (err) return reject(new Error(`Error al obtener stock: ${err.message}`))
        resolve(results || [])
      })
    })
  }
}
