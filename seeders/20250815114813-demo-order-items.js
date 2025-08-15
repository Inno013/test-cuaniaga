"use strict";
const { v4: uuidv4 } = require("uuid");

module.exports = {
  async up(queryInterface, Sequelize) {
    const orders = await queryInterface.sequelize.query(
      `SELECT id FROM "Orders"`,
      {
        type: Sequelize.QueryTypes.SELECT,
      }
    );

    const products = await queryInterface.sequelize.query(
      `SELECT id, price FROM "Products"`,
      {
        type: Sequelize.QueryTypes.SELECT,
      }
    );

    const orderItems = [];

    orders.forEach((order) => {
      const chosenProducts = [...products]
        .sort(() => 0.5 - Math.random())
        .slice(0, 10);

      chosenProducts.forEach((product) => {
        const quantity =
          product.price > 20000000 ? 1 : Math.floor(Math.random() * 5) + 1;
        const subtotal = quantity * parseFloat(product.price);
        orderItems.push({
          id: uuidv4(),
          orderId: order.id,
          productId: product.id,
          quantity,
          price: product.price,
          subtotal,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      });
    });

    await queryInterface.bulkInsert("OrderItems", orderItems);

    // Update totalAmount di Orders
    for (const order of orders) {
      const total = orderItems
        .filter((item) => item.orderId === order.id)
        .reduce((sum, item) => sum + parseFloat(item.subtotal), 0);
      await queryInterface.sequelize.query(
        `UPDATE "Orders" SET "totalAmount" = ${total} WHERE id = '${order.id}'`
      );
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("OrderItems", null, {});
  },
};
