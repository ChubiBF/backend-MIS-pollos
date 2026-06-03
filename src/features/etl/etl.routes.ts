import { Router } from 'express'
import { EtlController } from './etl.controller'

const router = Router()

router.post('/sync', EtlController.executeLoad)

export default router
