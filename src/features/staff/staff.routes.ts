import { Router } from 'express'
import { StaffController } from './staff.controller'
import { validateBody } from '../../shared/middlewares/validation.middleware'
import { CreateStaffSchema } from './staff.schema'

const router = Router()

router.post('/', validateBody(CreateStaffSchema), StaffController.create)

export default router
