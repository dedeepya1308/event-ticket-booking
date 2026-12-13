
const adminMiddleware = (req, res, next) => {
  // Check whether the user is authenticated
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  // Check whether the authenticated user is an admin
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Admin access required",
    });
  }

  // Allow admins to continue
  return next();
};

module.exports = adminMiddleware;
