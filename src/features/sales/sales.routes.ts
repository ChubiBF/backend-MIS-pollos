import { Router } from 'express'
import { SalesController } from './sales.controller'
import { validateBody } from '../../shared/middlewares/validation.middleware'
import { CreateSaleSchema } from './sales.schema'

const router = Router()

router.post('/', validateBody(CreateSaleSchema), SalesController.create)
router.get('/seed', SalesController.seed)
// router.get('/', SalesController.list)

export default router
