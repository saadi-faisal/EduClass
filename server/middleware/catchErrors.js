// Wraps a controller so any error is sent to the error handler in server.js
// (this saves us from writing try/catch in every function)
module.exports = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
