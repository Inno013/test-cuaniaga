const jwt = require("jsonwebtoken");
var { resError, codeError } = require("../helpers/response");
const { User } = require("../models");
const { where } = require("sequelize");

exports.setDataUser = async (req, res, next) => {
  try {
    // Cek apakah ada header Authorization
    if (!req.headers["authorization"]) {
      req.user = {};
      return next();
    }
    const decodedJwt = jwt.decode(req.headers["authorization"].split(" ")[1]);
    if (decodedJwt?.userId) {
      const user = await User.findByPk(decodedJwt.userId, {
        where: { suspend: false },
      });
      if (!user) {
        return resError(res, 404, "User Tidak Ditemukan");
      }
      req.user = user || {};
    } else {
      req.user = {};
    }
    next();
  } catch (error) {
    console.error(error);
    return resError(res, 500, `Gagal memverifikasi token.`);
  }
};
