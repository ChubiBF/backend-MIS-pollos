import type { Application, Request, Response } from 'express'
import express from 'express'
import salesRoutes from './features/sales/sales.routes'
import inventoryRoutes from './features/inventory/inventory.routes'
import staffRoutes from './features/staff/staff.routes'

const app: Application = express()

app.use(express.json())

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', message: 'SIG Copacabana API de gestión activa' })
})

app.use('/api/v1/sales', salesRoutes)
app.use('/api/v1/inventory', inventoryRoutes)
app.use('/api/v1/staff', staffRoutes)

export default app
