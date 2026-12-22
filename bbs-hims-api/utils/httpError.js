/* An error with an HTTP status: middleware/errorHandler.js sends its message back to the page */
const fail = (status, message) => Object.assign(new Error(message), { status })

export { fail }