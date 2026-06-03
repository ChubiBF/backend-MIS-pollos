import type { Application, Request, Response } from 'express'
import express from 'express'
import cors from 'cors'
import etlRoutes from './features/etl/etl.routes'
import kpisRoutes from './features/kpis/kpis.routes'
import strategiesRoutes from './features/strategies/strategies.routes'
import analyticsRoutes from './features/analytics/analytics.routes'
import olapRoutes from './features/olap/olap.routes'

const app: Application = express()

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning'],
  credentials: false,
  optionsSuccessStatus: 200
}))

app.use(express.json())

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', message: 'SIG Copacabana API de gesti�n activa' })
})

app.use('/api/v1/etl', etlRoutes)
app.use('/api/v1/kpis', kpisRoutes)
app.use('/api/v1/strategies', strategiesRoutes)
app.use('/api/v1/analytics', analyticsRoutes)
app.use('/api/v1/olap', olapRoutes)

export default app
