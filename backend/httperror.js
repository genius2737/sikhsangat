// What the server tells a caller when a request throws. Errors the code raised on purpose (a missing field, a bad value,
// "Request too large") carry a message written for people and are shown as they are. Anything else is a fault inside the
// server (a TypeError, a file error with a path in it): the caller gets a plain 500 and the details go to the log only.
const INTERNAL = [TypeError, RangeError, ReferenceError, SyntaxError, EvalError, URIError];

function isInternal(e) {
  if (!(e instanceof Error)) return true;
  if (e.status || e.field) return false; // raised on purpose
  if (typeof e.code === 'string' || e.syscall || e.errno != null) return true; // a system error: ENOENT, EACCES...
  return INTERNAL.some((T) => e instanceof T);
}

function describe(e) {
  if (isInternal(e)) return { status: 500, body: { error: 'Something went wrong on the server. Please try again.' }, internal: true };
  const status = Number.isInteger(e.status) && e.status >= 400 && e.status < 600 ? e.status : 400;
  return { status, body: { error: e.message || 'bad request', ...(e.field ? { field: e.field } : {}) } };
}

module.exports = { describe, isInternal };
