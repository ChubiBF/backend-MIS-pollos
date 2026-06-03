import { Router } from 'express'
import { OlapController } from './olap.controller'

const router = Router()

router.get('/query', OlapController.sliceAndDice)

export default router
