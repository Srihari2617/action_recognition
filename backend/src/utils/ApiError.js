// Error with an HTTP status code. The central error handler turns it into a JSON response.
export default class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
