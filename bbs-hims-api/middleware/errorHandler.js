/* Unknown API address */
const notFound = (req, res) => {
  res.status(404).json({ ok: false, message: 'API route not found' })
}

/* Every error ends here (Express 5 also catches async errors).
   Expected errors (400, 401, 403, 404, 409, 429) only send their message; real failures are also printed. */
const errorHandler = (err, req, res, next) => {
  const status = err.status || 500
  if (status >= 500) console.error(err)
  res.status(status).json({ ok: false, message: status >= 500 ? 'Server error. Please try again.' : err.message })
}

export { notFound, errorHandler }