const { Order, OrderItem, Product, User } = require("../models");
const hrp = require("../helpers/response");
const db = require("../models/index");

exports.createOrder = async (req, res, next) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { items, notes } = req.body;
    const userId = req.user.id;

    if (!items || !Array.isArray(items) || items.length === 0) {
      const err = new Error("Items pesanan harus diisi");
      err.statusCode = 400;
      throw err;
    }

    let totalAmount = 0;
    const orderItems = [];

    // Validasi setiap item dan hitung total
    for (const item of items) {
      const { productId, quantity } = item;

      if (!productId || !quantity || quantity <= 0) {
        const err = new Error(
          "Product ID dan quantity harus diisi dengan benar"
        );
        err.statusCode = 400;
        throw err;
      }

      const product = await Product.findByPk(productId, { transaction });

      if (!product) {
        const err = new Error(`Produk dengan ID ${productId} tidak ditemukan`);
        err.statusCode = 404;
        throw err;
      }

      if (!product.active) {
        const err = new Error(`Produk "${product.name}" tidak tersedia`);
        err.statusCode = 400;
        throw err;
      }

      if (product.stock < quantity) {
        const err = new Error(
          `Stok produk "${product.name}" tidak mencukupi. Stok tersedia: ${product.stock}`
        );
        err.statusCode = 400;
        throw err;
      }

      // Kurangi stok produk
      await product.update(
        {
          stock: product.stock - quantity,
        },
        { transaction }
      );

      const itemTotal = product.price * quantity;
      totalAmount += itemTotal;

      orderItems.push({
        productId: product.id,
        quantity,
        price: product.price,
        subtotal: itemTotal,
      });
    }

    // Buat order
    const order = await Order.create(
      {
        userId,
        totalAmount,
        status: "pending",
        notes: notes || "",
        orderDate: new Date(),
      },
      { transaction }
    );

    // Buat order items
    for (const orderItem of orderItems) {
      await OrderItem.create(
        {
          orderId: order.id,
          ...orderItem,
        },
        { transaction }
      );
    }

    await transaction.commit();

    // Ambil order lengkap dengan items
    const completeOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          include: [Product],
        },
      ],
    });

    return hrp.resSukses(res, 201, "Pesanan berhasil dibuat.", completeOrder);
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { status, startDate, endDate } = req.query;

    const whereCondition = {
      userId,
      ...(status && { status }),
      ...(startDate &&
        endDate && {
          orderDate: {
            [db.Sequelize.Op.between]: [new Date(startDate), new Date(endDate)],
          },
        }),
    };

    const orders = await Order.findAll({
      where: whereCondition,
      include: [
        {
          model: OrderItem,
          include: [Product],
        },
      ],
      order: [["orderDate", "DESC"]],
    });

    return hrp.resSukses(
      res,
      200,
      "Berhasil mendapatkan riwayat pesanan.",
      orders
    );
  } catch (error) {
    next(error);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await Order.findOne({
      where: {
        id,
        ...(req.user.is_admin ? {} : { userId }), // Admin bisa lihat semua order
      },
      include: [
        {
          model: OrderItem,
          include: [Product],
        },
        {
          model: User,
          attributes: ["id", "name", "username"],
        },
      ],
    });

    if (!order) {
      return hrp.resGagal(res, 404, "Pesanan tidak ditemukan");
    }

    return hrp.resSukses(
      res,
      200,
      "Berhasil mendapatkan detail pesanan.",
      order
    );
  } catch (error) {
    next(error);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, userId, startDate, endDate } = req.query;

    const whereCondition = {
      ...(status && { status }),
      ...(userId && { userId }),
      ...(startDate &&
        endDate && {
          orderDate: {
            [db.Sequelize.Op.between]: [new Date(startDate), new Date(endDate)],
          },
        }),
    };

    const orders = await Order.findAll({
      where: whereCondition,
      include: [
        {
          model: OrderItem,
          include: [Product],
        },
        {
          model: User,
          attributes: ["id", "name", "username"],
        },
      ],
      order: [["orderDate", "DESC"]],
    });

    return hrp.resSukses(
      res,
      200,
      "Berhasil mendapatkan semua pesanan.",
      orders
    );
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!status || !validStatuses.includes(status)) {
      const err = new Error(
        `Status harus salah satu dari: ${validStatuses.join(", ")}`
      );
      err.statusCode = 400;
      throw err;
    }

    const order = await Order.findByPk(id);

    if (!order) {
      return hrp.resGagal(res, 404, "Pesanan tidak ditemukan");
    }

    await order.update({ status });

    return hrp.resSukses(res, 200, "Status pesanan berhasil diupdate.", order);
  } catch (error) {
    next(error);
  }
};

exports.cancelOrder = async (req, res, next) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await Order.findOne({
      where: {
        id,
        ...(req.user.is_admin ? {} : { userId }), // Admin bisa cancel semua order
      },
      include: [OrderItem],
      transaction,
    });

    if (!order) {
      return hrp.resGagal(res, 404, "Pesanan tidak ditemukan");
    }

    if (order.status === "cancelled") {
      const err = new Error("Pesanan sudah dibatalkan");
      err.statusCode = 400;
      throw err;
    }

    if (order.status === "delivered") {
      const err = new Error("Pesanan yang sudah dikirim tidak bisa dibatalkan");
      err.statusCode = 400;
      throw err;
    }

    // Kembalikan stok produk
    for (const item of order.OrderItems) {
      const product = await Product.findByPk(item.productId, { transaction });
      if (product) {
        await product.update(
          {
            stock: product.stock + item.quantity,
          },
          { transaction }
        );
      }
    }

    // Update status order
    await order.update({ status: "cancelled" }, { transaction });

    await transaction.commit();

    return hrp.resSukses(res, 200, "Pesanan berhasil dibatalkan.", order);
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};
