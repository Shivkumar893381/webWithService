export function notFound(req, res) {
  res.status(404).json({ message: 'API route not found.' })
}

export function errorHandler(err, req, res, next) {
  console.error(err)
  // Malformed JSON body
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON in request body.' })
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request body is too large.' })
  const status = err.status || err.statusCode || 500
  // Never leak internal error details (database errors, stack info) for server errors.
  const message = status >= 500 ? 'Internal server error.' : err.message || 'Request failed.'
  res.status(status).json({ message })
}
