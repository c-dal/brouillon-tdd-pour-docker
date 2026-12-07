const { validateToken } = require("../utils/jwt");
const sendError = require("../utils/sendError");

//required for /api/rooms
function requireAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return sendError(res, 401, "UNAUTHORIZED", "Authentication required");
  }

  try {
    const payload = validateToken(header.slice(7));
    req.user = { id: payload.userId };
    return next();
  } catch (_error) {
    return sendError(res, 401, "UNAUTHORIZED", "Invalid or expired token");
  }
}

module.exports = requireAuth;
