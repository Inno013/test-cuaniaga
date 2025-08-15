const { User } = require("../models");
const hrp = require("../helpers/response");
const bcrypt = require("bcrypt");
var jwt = require("jsonwebtoken");
const db = require("../models/index");

require("dotenv").config();

const accessTokenExpiration = process.env.JWT_EXPIRATION_ACCESS_TOKEN;
const refreshTokenExpiration = process.env.JWT_EXPIRATION_ACCESS_TOKEN_REFRESH;

const generateToken = function (user, accessToken = true) {
  return jwt.sign(
    { userId: user.id },
    accessToken
      ? process.env.JWT_SECRET_KEY
      : process.env.JWT_REFRESH_SECRET_KEY,
    {
      expiresIn: accessToken ? accessTokenExpiration : refreshTokenExpiration,
    }
  );
};

exports.login = async function (req, res, next) {
  try {
    const { username, password } = req.body;

    if (!(username && password)) {
      const err = new Error("Semua inputan harus diisi");
      err.statusCode = 400;
      throw err;
    }

    const user = await User.findOne({
      where: { username: username, suspend: false },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      const err = new Error("Username atau password salah");
      err.statusCode = 404;
      throw err;
    }

    const accessToken = generateToken(user);

    user.set({
      token: accessToken,
      last_login: new Date(),
    });

    jwt.verify(
      user.refresh_token,
      process.env.JWT_REFRESH_SECRET_KEY,
      (err, decoded) => {
        if (err) {
          user.set({ refresh_token: generateToken(user, false) });
        }
      }
    );
    await user.save();

    var resultData = {
      id: user.id,
      token: user.token,
      refreshToken: user.refresh_token,
    };

    return hrp.resSukses(res, 200, "Login Sukses", resultData);
  } catch (err) {
    next(err);
  }
};

exports.register = async function (req, res, next) {
  try {
    const { name, username, password, is_admin } = req.body;

    const authResult = await User.findOne({
      where: {
        username: username,
      },
      attributes: { exclude: ["password"] },
    });

    if (authResult) {
      const err = new Error("Maaf, username sudah terdaftar.");
      err.statusCode = 409;
      throw err;
    }

    const auth = await User.create({
      name: name,
      username: username,
      password: await bcrypt.hash(password, 10),
      ...(is_admin && { is_admin }),
    });

    auth.set({ password: null });
    return hrp.resSukses(res, 200, "Berhasil mendaftarkan akun", auth);
  } catch (err) {
    next(err);
  }
};

exports.logout = async function (req, res, next) {
  try {
    const user = req?.user;
    user.update({ token: null, refresh_token: null });

    return hrp.resSukses(res, 200, "Logout Sukses");
  } catch (err) {
    next(err);
  }
};

exports.refresh = async function (req, res, next) {
  try {
    const { refreshToken } = req.body;

    var userId;

    jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET_KEY,
      (err, decoded) => {
        if (err) {
          const err = new Error("Gagal verifikasi token");
          err.statusCode = 400;
          throw err;
        }
        userId = decoded.userId;
      }
    );

    if (!userId) {
      const err = new Error("User tidak ditemukan");
      err.statusCode = 403;
      throw err;
    }

    const user = await User.findOne({
      where: { id: userId },
    });

    if (!user) {
      const err = new Error("User tidak ditemukan");
      err.statusCode = 403;
      throw err;
    }

    const accessToken = generateToken(user);
    const refreshedToken = generateToken(user, false);

    if (user) {
      user.set({ token: accessToken });
      user.set({ refreshToken: refreshedToken });
      await user.save();

      return hrp.resSukses(res, 200, "Berhasil generate token", {
        token: accessToken,
        refreshToken: refreshedToken,
      });
    }
    return hrp.resGagal(res, 500, "Gagal Generate");
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async function (req, res, next) {
  try {
    const { id, username, name, password } = req.body;
    const user = id
      ? await User.findByPk(id, {
          attributes: [
            "id",
            "username",
            "name",
            "is_admin",
            "suspend",
            "last_login",
          ],
        })
      : req?.user;
    if (!user) {
      return hrp.resGagal(res, 404, "User tidak ditemukan");
    }

    const setData = {
      ...(username && { username }),
      ...(name && { name }),
      ...(password && { password: await bcrypt.hash(password, 10) }),
    };

    user.set(setData);
    await user.save();

    return hrp.resSukses(res, 200, `Akun berhasil diperbarui`);
  } catch (err) {
    next(err);
  }
};

exports.getUserAuthData = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = id
      ? await User.findByPk(id, {
          attributes: [
            "id",
            "username",
            "name",
            "is_admin",
            "suspend",
            "last_login",
          ],
        })
      : req?.user;
    if (!user) {
      return hrp.resGagal(res, 404, "User tidak ditemukan");
    }

    const userData = {
      id: user.id,
      username: user.username,
      name: user.name,
      is_admin: user.is_admin,
      suspend: user.suspend,
      last_login: user.last_login,
    };

    return hrp.resSukses(res, 200, "Berhasil mendapatkan Users.", userData);
  } catch (error) {
    console.error(error);
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { ids, suspend } = req.query;

    const whereCondition = {
      ...(suspend && { suspend: suspend === "true" }),
      ...(ids && { id: { [db.Sequelize.Op.in]: ids.split(",") } }),
    };

    const users = await User.findAll({
      where: whereCondition,
      attributes: [
        "id",
        "username",
        "name",
        "is_admin",
        "suspend",
        "last_login",
      ],
    });

    return hrp.resSukses(res, 200, "Berhasil mendapatkan semua Users.", users);
  } catch (error) {
    next(error);
  }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);

    if (!user) {
      const err = new Error("User tidak ditemukan");
      err.statusCode = 404;
      throw err;
    }
    if (!user.suspend) {
      await user.update({ suspend: true });
      return hrp.resSukses(res, 200, "User berhasil dinonaktifkan");
    } else {
      await user.update({ suspend: false });
      return hrp.resSukses(res, 200, "User berhasil diaktifkan");
    }
  } catch (error) {
    next(error);
  }
};
