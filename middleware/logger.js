export function logger(request, response, next) {
  const path = request.path

  response.on('finish', () => {
    console.log(`${request.method} ${path} ${response.statusCode}`)
  })

  next()
}
