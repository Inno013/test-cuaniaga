const jwt = require("jsonwebtoken");
const response = require("../helpers/response");
const { User } = require("../models");

// Konfigurasi routes yang tidak memerlukan JWT
const publicRoutes = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/refresh-token",
  "/api/products",
];

// Middleware untuk validasi JWT
const authenticateToken = async (req, res, next) => {
  try {
    // Ambil token dari header Authorization
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      const error = new Error("No token provided");
      error.statusCode = 401;
      throw error;
    }

    // Verifikasi token
    jwt.verify(token, process.env.JWT_SECRET_KEY, async (err, decoded) => {
      if (err) {
        if (err.name === "TokenExpiredError") {
          const error = new Error("Token expired");
          error.statusCode = 401;
          throw error;
        }
        const error = new Error("Invalid token");
        error.statusCode = 403;
        throw error;
      }

      // Ambil user dari database dan set ke req.user
      try {
        const user = await User.findByPk(decoded.userId, {
          where: { suspend: false },
          attributes: ["id", "username", "name", "is_admin", "suspend"],
        });

        if (!user) {
          const error = new Error("User not found");
          error.statusCode = 404;
          throw error;
        }

        if (user.suspend) {
          const error = new Error("User account suspended");
          error.statusCode = 403;
          throw error;
        }

        req.user = user;
        next();
      } catch (dbError) {
        const error = new Error("Authentication failed");
        error.statusCode = 401;
        throw error;
      }
    });
  } catch (err) {
    console.log(err);
    return response.resError(
      res,
      err.statusCode || 500,
      err.message || "Authentication failed"
    );
  }
};

// Middleware utama untuk mengatur routes
const jwtMiddleware = (req, res, next) => {
  const path = req.path;
  const method = req.method;

  // Cek apakah route termasuk dalam public routes
  const isPublicRoute = publicRoutes.some((route) => {
    // Exact match
    if (route === path) return true;

    // Khusus untuk products - GET method bisa public, yang lain harus auth
    if (route === "/api/products" && path.startsWith("/api/products")) {
      if (method === "GET") {
        // GET /api/products dan GET /api/products/:id bisa public
        const productIdRegex = /^\/api\/products(\/\d+)?$/;
        return productIdRegex.test(path);
      }
      return false;
    }

    // Pattern match untuk routes dengan parameter
    const routePattern = route.replace(/:\w+/g, "[^/]+");
    const regex = new RegExp(`^${routePattern}$`);
    return regex.test(path);
  });

  if (isPublicRoute) {
    return next();
  }

  // Jika route private, gunakan authentication
  return authenticateToken(req, res, next);
};

// Middleware khusus untuk admin routes
const requireAdmin = (req, res, next) => {
  if (!req.user || !req.user.is_admin) {
    return response.resError(res, 403, "Access forbidden: Admins only");
  }
  next();
};

module.exports = {
  jwtMiddleware,
  authenticateToken,
  requireAdmin,
};
