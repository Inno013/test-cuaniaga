import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = "http://localhost:9000/api/auth";

export let options = {
  vus: 1,
  iterations: 1,
};

export function testAuth() {
  // Login
  let loginRes = http.post(
    `${BASE_URL}/login`,
    JSON.stringify({
      username: "andi.pratama",
      password: "1sampai8",
    }),
    {
      headers: { "Content-Type": "application/json" },
    }
  );
  check(loginRes, { "login success": (r) => r.status === 200 });
  let token = loginRes.json("data.token");

  // Refresh token
  let refreshRes = http.post(
    `${BASE_URL}/refresh-token`,
    JSON.stringify({
      refreshToken: loginRes.json("data.refreshToken"),
    }),
    {
      headers: { "Content-Type": "application/json" },
    }
  );
  check(refreshRes, { "refresh token success": (r) => r.status === 200 });

  // Get current user
  let meRes = http.get(`${BASE_URL}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  check(meRes, { "get current user success": (r) => r.status === 200 });

  sleep(1);
}
