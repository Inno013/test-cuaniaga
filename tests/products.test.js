import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = "http://localhost:9000/api/products";

export function testProducts(adminToken) {
  // Get all products (public)
  let resAll = http.get(BASE_URL);
  check(resAll, { "get all products success": (r) => r.status === 200 });

  // Nama produk unik
  const uniqueName = `Laptop Gaming ${__VU}-${Date.now()}`;

  // Create product (admin)
  let createRes = http.post(
    BASE_URL,
    JSON.stringify({
      name: uniqueName,
      description: "Laptop untuk gaming",
      price: 15000000,
      stock: 5,
      category: "elektronik",
    }),
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
    }
  );

  check(createRes, { "create product success": (r) => r.status === 201 });

  // Ambil ID produk kalau create sukses
  let productId = null;
  if (createRes.status === 201) {
    productId = createRes.json("data.id");
  } else {
    console.log(
      `Create product failed: ${createRes.status} - ${createRes.body}`
    );
    return; // hentikan test untuk user ini
  }

  // Update product
  let updateRes = http.put(
    `${BASE_URL}/${productId}`,
    JSON.stringify({
      name: `${uniqueName} Updated`,
      price: 16000000,
      stock: 4,
    }),
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
    }
  );
  check(updateRes, { "update product success": (r) => r.status === 200 });

  // Toggle status
  let toggleRes = http.patch(`${BASE_URL}/${productId}/toggle-status`, null, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  check(toggleRes, {
    "toggle product status success": (r) => r.status === 200,
  });

  // Delete product
  let deleteRes = http.del(`${BASE_URL}/${productId}`, null, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  check(deleteRes, { "delete product success": (r) => r.status === 200 });

  sleep(1);
}
