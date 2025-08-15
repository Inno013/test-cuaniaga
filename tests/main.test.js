import http from "k6/http";
import { check } from "k6";
import { testAuth } from "./auth.test.js";
import { testProducts } from "./products.test.js";
import { testOrders } from "./orders.test.js";

const BASE_URL = "http://localhost:9000/api/auth";

export let options = {
  stages: [
    { duration: "10s", target: 50 },
    { duration: "50s", target: 100 },
    { duration: "10s", target: 0 },
  ],
};

export default function () {
  let adminLogin = http.post(
    `${BASE_URL}/login`,
    JSON.stringify({
      username: "andi.pratama",
      password: "1sampai8",
    }),
    { headers: { "Content-Type": "application/json" } }
  );
  let adminToken = adminLogin.json("data.token");

  let userLogin = http.post(
    `${BASE_URL}/login`,
    JSON.stringify({
      username: "budi.santoso",
      password: "1sampai8",
    }),
    { headers: { "Content-Type": "application/json" } }
  );
  let userToken = userLogin.json("data.token");

  testAuth();
  testProducts(adminToken);
  let productId = [
    "a1b2c3d4-e5f6-4789-aaaa-bbbbbbbbbbbb",
    "b2c3d4e5-f6a1-4789-bbbb-cccccccccccc",
    "c3d4e5f6-a1b2-4789-cccc-dddddddddddd",
    "d4e5f6a1-b2c3-4789-dddd-eeeeeeeeeeee",
    "e5f6a1b2-c3d4-4789-eeee-ffffffffffff",
    "f6a1b2c3-d4e5-4789-ffff-111111111111",
    "a1b2c3d4-e5f6-4789-1111-222222222222",
    "b2c3d4e5-f6a1-4789-2222-333333333333",
    "c3d4e5f6-a1b2-4789-3333-444444444444",
    "d4e5f6a1-b2c3-4789-4444-555555555555",
    "e5f6a1b2-c3d4-4789-5555-666666666666",
    "f6a1b2c3-d4e5-4789-6666-777777777777",
    "a1b2c3d4-e5f6-4789-7777-888888888888",
    "b2c3d4e5-f6a1-4789-8888-999999999999",
    "c3d4e5f6-a1b2-4789-9999-aaaaaaaaaaaa",
  ];
  testOrders(userToken, adminToken, productId);
}
