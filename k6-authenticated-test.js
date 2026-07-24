import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 10,           // 10 virtual users
  duration: "10s",   // Run for 10 seconds
};

// setup runs once before load testing begins to authenticate and get JWT tokens
export function setup() {
  const loginUrl = "http://localhost:3001/api/auth/login";
  const params = {
    headers: {
      "Content-Type": "application/json",
    },
  };

  // 1. Authenticate as Super Admin
  const adminRes = http.post(
    loginUrl,
    JSON.stringify({
      email: "admin@rentpgms.com",
      password: "Admin@123",
    }),
    params
  );

  // 2. Authenticate as PG Owner
  const ownerRes = http.post(
    loginUrl,
    JSON.stringify({
      email: "owner@stayhub.com",
      password: "Owner@123",
    }),
    params
  );

  const adminToken = adminRes.json().accessToken;
  const ownerToken = ownerRes.json().accessToken;

  if (!adminToken || !ownerToken) {
    console.error("Failed to authenticate setup. Check admin/owner credentials.");
  }

  return { adminToken, ownerToken };
}

export default function (data) {
  // 1. Load test Super Admin Dashboard
  const adminParams = {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${data.adminToken}`,
    },
  };
  const adminRes = http.get("http://localhost:3001/api/admin/dashboard", adminParams);
  check(adminRes, {
    "Admin Dashboard Status is 200": (r) => r.status === 200,
  });

  // 2. Load test PG Owner Dashboard (Consolidated overview: pgId = all)
  const ownerParams = {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${data.ownerToken}`,
    },
  };
  const ownerRes = http.get("http://localhost:3001/api/pg/all/dashboard", ownerParams);
  check(ownerRes, {
    "Owner Dashboard Status is 200": (r) => r.status === 200,
  });

  sleep(0.1); // Small pacing to prevent immediate server starvation
}
