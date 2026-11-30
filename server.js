import { fileURLToPath } from 'node:url'
import express from 'express'
import { logger } from './middleware/logger.js'
import lessons from './routes/lessons.js'

const app = express()
const port = Number(process.env.PORT || 3000)
const imagesDirectory = fileURLToPath(new URL('./images/', import.meta.url))

app.use(logger)

app.use('/images', express.static(imagesDirectory))
app.use('/images', (request, response) => {
  response.status(404).json({ error: 'Lesson image not found.' })
})

app.use('/lessons', lessons)

app.get('/health', (request, response) => {
  response.json({ status: 'ok' })
})

app.listen(port, (error) => {
  if (error) {
    throw error
  }

  console.log(`API listening on port ${port}`)
})
