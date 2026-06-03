import { Router } from 'express'
import { KpiController } from './kpis.controller'
import { validateBody } from '../../shared/middlewares/validation.middleware'
import { SetMetaSchema } from './kpis.schema'

const router = Router()

router.post('/goals', validateBody(SetMetaSchema), KpiController.setGoal)
router.get('/goals', KpiController.getGoals)

export default router
