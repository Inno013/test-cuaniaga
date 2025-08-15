const { Product } = require("../models");
const hrp = require("../helpers/response");
const db = require("../models/index");

exports.getAllProducts = async (req, res, next) => {
  try {
    const { category, stock, active, ids } = req.query;

    const whereCondition = {
      ...(category && { category }),
      ...(stock && { stock: { [db.Sequelize.Op.gte]: parseInt(stock) } }),
      ...(active !== undefined && { active: active === "true" }),
      ...(ids && { id: { [db.Sequelize.Op.in]: ids.split(",") } }),
    };

    const products = await Product.findAll({
      where: whereCondition,
      attributes: [
        "id",
        "name",
        "description",
        "price",
        "stock",
        "category",
        "active",
        "createdAt",
        "updatedAt",
      ],
      order: [["createdAt", "DESC"]],
    });

    return hrp.resSukses(
      res,
      200,
      "Berhasil mendapatkan semua produk.",
      products
    );
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id, {
      attributes: [
        "id",
        "name",
        "description",
        "price",
        "stock",
        "category",
        "active",
        "createdAt",
        "updatedAt",
      ],
    });

    if (!product) {
      return hrp.resGagal(res, 404, "Produk tidak ditemukan");
    }

    return hrp.resSukses(res, 200, "Berhasil mendapatkan produk.", product);
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, stock, category } = req.body;

    if (!(name && price && stock >= 0)) {
      const err = new Error("Nama produk, harga, dan stok harus diisi");
      err.statusCode = 400;
      throw err;
    }

    if (price < 0) {
      const err = new Error("Harga produk tidak boleh negatif");
      err.statusCode = 400;
      throw err;
    }

    if (stock < 0) {
      const err = new Error("Stok produk tidak boleh negatif");
      err.statusCode = 400;
      throw err;
    }

    const product = await Product.create({
      name,
      description: description || "",
      price: parseFloat(price),
      stock: parseInt(stock),
      category: category || "umum",
      active: true,
    });

    return hrp.resSukses(res, 201, "Produk berhasil dibuat.", product);
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category, active } = req.body;

    const product = await Product.findByPk(id);

    if (!product) {
      return hrp.resGagal(res, 404, "Produk tidak ditemukan");
    }

    if (price !== undefined && price < 0) {
      const err = new Error("Harga produk tidak boleh negatif");
      err.statusCode = 400;
      throw err;
    }

    if (stock !== undefined && stock < 0) {
      const err = new Error("Stok produk tidak boleh negatif");
      err.statusCode = 400;
      throw err;
    }

    const updatedData = {
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(price !== undefined && { price: parseFloat(price) }),
      ...(stock !== undefined && { stock: parseInt(stock) }),
      ...(category && { category }),
      ...(active !== undefined && { active }),
    };

    await product.update(updatedData);

    return hrp.resSukses(res, 200, "Produk berhasil diupdate.", product);
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
      return hrp.resGagal(res, 404, "Produk tidak ditemukan");
    }

    await product.destroy();

    return hrp.resSukses(res, 200, "Produk berhasil dihapus.", null);
  } catch (error) {
    next(error);
  }
};

exports.toggleProductStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
      return hrp.resGagal(res, 404, "Produk tidak ditemukan");
    }

    await product.update({ active: !product.active });

    const status = product.active ? "diaktifkan" : "dinonaktifkan";
    return hrp.resSukses(res, 200, `Produk berhasil ${status}.`, product);
  } catch (error) {
    next(error);
  }
};
