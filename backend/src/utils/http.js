class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}


const handle = (fn) => (req, res, next) => fn(req, res, next).catch(next)

module.exports = { HttpError, handle }
