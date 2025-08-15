"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const products = [
      {
        id: "a1b2c3d4-e5f6-4789-aaaa-bbbbbbbbbbbb",
        name: "Laptop Asus ROG Zephyrus G14",
        category: "Elektronik",
        price: 24500000,
        stock: 10,
      },
      {
        id: "b2c3d4e5-f6a1-4789-bbbb-cccccccccccc",
        name: "iPhone 15 Pro Max 256GB",
        category: "Elektronik",
        price: 26500000,
        stock: 15,
      },
      {
        id: "c3d4e5f6-a1b2-4789-cccc-dddddddddddd",
        name: "Kemeja Batik Pria Lengan Panjang",
        category: "Fashion",
        price: 350000,
        stock: 50,
      },
      {
        id: "d4e5f6a1-b2c3-4789-dddd-eeeeeeeeeeee",
        name: "Sepatu Nike Air Jordan 1",
        category: "Fashion",
        price: 2200000,
        stock: 25,
      },
      {
        id: "e5f6a1b2-c3d4-4789-eeee-ffffffffffff",
        name: "Kopi Arabika Gayo 1kg",
        category: "Makanan",
        price: 150000,
        stock: 100,
      },
      {
        id: "f6a1b2c3-d4e5-4789-ffff-111111111111",
        name: "Meja Kantor Minimalis Kayu Jati",
        category: "Furniture",
        price: 1800000,
        stock: 8,
      },
      {
        id: "a1b2c3d4-e5f6-4789-1111-222222222222",
        name: "Headset Logitech G Pro X",
        category: "Elektronik",
        price: 1750000,
        stock: 20,
      },
      {
        id: "b2c3d4e5-f6a1-4789-2222-333333333333",
        name: "Tas Ransel Eiger 30L",
        category: "Fashion",
        price: 950000,
        stock: 30,
      },
      {
        id: "c3d4e5f6-a1b2-4789-3333-444444444444",
        name: "Smartwatch Samsung Galaxy Watch 6",
        category: "Elektronik",
        price: 4800000,
        stock: 18,
      },
      {
        id: "d4e5f6a1-b2c3-4789-4444-555555555555",
        name: "Beras Premium Pandan Wangi 5kg",
        category: "Makanan",
        price: 75000,
        stock: 200,
      },
      {
        id: "e5f6a1b2-c3d4-4789-5555-666666666666",
        name: "Kaos Polos Uniqlo",
        category: "Fashion",
        price: 120000,
        stock: 150,
      },
      {
        id: "f6a1b2c3-d4e5-4789-6666-777777777777",
        name: "Blender Philips 500W",
        category: "Elektronik",
        price: 650000,
        stock: 12,
      },
      {
        id: "a1b2c3d4-e5f6-4789-7777-888888888888",
        name: "Micropone Rode NT1-A",
        category: "Elektronik",
        price: 3100000,
        stock: 5,
      },
      {
        id: "b2c3d4e5-f6a1-4789-8888-999999999999",
        name: "Sofa Minimalis 3 Seater",
        category: "Furniture",
        price: 3500000,
        stock: 6,
      },
      {
        id: "c3d4e5f6-a1b2-4789-9999-aaaaaaaaaaaa",
        name: "Coklat SilverQueen 65gr",
        category: "Makanan",
        price: 15000,
        stock: 300,
      },
    ].map((p) => ({
      description: `Produk ${p.name} berkualitas tinggi kategori ${p.category}`,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...p,
    }));

    await queryInterface.bulkInsert("Products", products);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Products", null, {});
  },
};
