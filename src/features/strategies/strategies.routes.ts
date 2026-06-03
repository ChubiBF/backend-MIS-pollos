import { Router } from 'express'
import { StrategyController } from './strategies.controller'
import { validateBody } from '../../shared/middlewares/validation.middleware'
import { CreateStrategySchema } from './strategies.schema'

const router = Router()

router.post('/', validateBody(CreateStrategySchema), StrategyController.register)

router.get('/', StrategyController.getAll)

export default router
