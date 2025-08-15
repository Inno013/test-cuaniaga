"use strict";
const { v4: uuidv4 } = require("uuid");

module.exports = {
  async up(queryInterface, Sequelize) {
    const userIds = await queryInterface.sequelize.query(
      `SELECT id FROM "Users"`,
      {
        type: Sequelize.QueryTypes.SELECT,
      }
    );
    // const userIds = [
    //   "b06bb507-b097-4568-a1ea-f9940b6da5fe",
    //   "82680935-9153-4851-8ec9-1b4b5fa109c1",
    //   "faec33c6-02e1-418b-a89d-6e66c3b193fa",
    //   "3ba9eff2-4dc3-47ff-be95-2cb523687bd4",
    //   "bb058735-41de-4429-87f1-ff11bf2c2050",
    //   "1d5ad6e9-f7eb-4be0-b83c-585cafb83487",
    //   "b835c3a8-68e9-4a7d-806f-bcfe13ce540f",
    //   "b48709ae-9613-447f-ba68-88075dcee79d",
    //   "68f3ee5d-4198-4b1c-935d-c9693e3986f9",
    //   "1b8a1948-4408-47c6-86aa-dc8c26d93c46",
    // ];

    const statuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];
    const orders = [];

    for (let i = 0; i < 20; i++) {
      orders.push({
        id: uuidv4(),
        userId: userIds[i % userIds.length].id,
        totalAmount: 0,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        notes: "",
        orderDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    await queryInterface.bulkInsert("Orders", orders);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Orders", null, {});
  },
};
