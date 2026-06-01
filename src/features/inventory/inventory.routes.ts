import { Router } from 'express'
import { InventoryController } from './inventory.controller'
import { validateBody } from '../../shared/middlewares/validation.middleware'
import { UpdateStockSchema } from './inventory.schema'

const router = Router()

router.put('/', validateBody(UpdateStockSchema), InventoryController.updateStock)

router.get('/:idSucursal', InventoryController.getStock)

export default router
