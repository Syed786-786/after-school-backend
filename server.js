import express from 'express'

const app = express()
const port = Number(process.env.PORT || 3000)

app.get('/health', (request, response) => {
  response.json({ status: 'ok' })
})

app.listen(port, (error) => {
  if (error) {
    throw error
  }

  console.log(`API listening on port ${port}`)
})
