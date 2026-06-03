import { Router } from 'express'
import { AnalyticsController } from './analytics.controller'

const router = Router()

router.get('/dashboard', AnalyticsController.getDashboard)

export default router
