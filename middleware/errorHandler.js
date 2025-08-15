const response = require("../helpers/response");

function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.name) {
    switch (err.name) {
      case "SequelizeUniqueConstraintError":
        return response.resError(res, 409, err.errors[0].message);

      case "SequelizeValidationError":
        return response.resGagal(
          res,
          400,
          "Validasi Gagal",
          err.errors.map((e) => e.message)
        );

      case "SequelizeDatabaseError":
        return response.resError(res, 500, `Database Error: ${err.message}`);

      default:
        return response.resError(
          res,
          err.statusCode || 500,
          err.message || "Error tidak terduga"
        );
    }
  }

  return response.resError(
    res,
    err.statusCode || 500,
    err.message || "Maaf, Terjadi Kesalahan. Silahkan ulangi lagi."
  );
}

module.exports = errorHandler;
