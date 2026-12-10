import { fileURLToPath } from 'node:url'
import express from 'express'
import { cors } from './middleware/cors.js'
import { logger } from './middleware/logger.js'
import enrolment from './routes/enrolment.js'
import lessons from './routes/lessons.js'
import orders from './routes/orders.js'
import teachers from './routes/teachers.js'

const app = express()
const port = Number(process.env.PORT || 3000)
const staticFilesDirectory = fileURLToPath(new URL('./staticFiles/', import.meta.url))

app.use(logger)
app.use(cors)
app.use(express.json())

app.use('/images', express.static(staticFilesDirectory))
app.use('/images', (request, response) => {
  response.status(404).json({ error: 'Lesson image not found.' })
})

app.use('/lessons', lessons)
app.use('/orders', orders)
app.use('/teachers', teachers)
app.use('/enrolment', enrolment)

app.get('/health', (request, response) => {
  response.json({ status: 'ok' })
})

app.use((request, response) => {
  response.status(404).json({ error: 'Route not found.' })
})

app.listen(port, (error) => {
  if (error) {
    throw error
  }

  console.log(`API listening on port ${port}`)
})
