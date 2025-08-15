import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = "http://localhost:9000/api/orders";

export function testOrders(userToken, adminToken, productIds) {
  let randomProductId =
    productIds[Math.floor(Math.random() * productIds.length)];
  // Create order
  let createRes = http.post(
    BASE_URL,
    JSON.stringify({
      items: [{ productId: randomProductId, quantity: 1 }],
      notes: "Kirim sore hari",
    }),
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userToken}`,
      },
    }
  );
  check(createRes, { "create order success": (r) => r.status === 201 });
  let orderId = createRes.json("data.id");

  // Get my orders
  let myOrdersRes = http.get(`${BASE_URL}/my-orders`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  check(myOrdersRes, { "get my orders success": (r) => r.status === 200 });

  // Cancel order
  let cancelRes = http.patch(`${BASE_URL}/${orderId}/cancel`, null, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  check(cancelRes, { "cancel order success": (r) => r.status === 200 });

  // Admin get all orders
  let allOrdersRes = http.get(BASE_URL, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  check(allOrdersRes, {
    "admin get all orders success": (r) => r.status === 200,
  });

  // Admin update order status
  let statusRes = http.patch(
    `${BASE_URL}/${orderId}/status`,
    JSON.stringify({
      status: "confirmed",
    }),
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
    }
  );
  check(statusRes, {
    "admin update order status success": (r) => r.status === 200,
  });

  sleep(1);
}
