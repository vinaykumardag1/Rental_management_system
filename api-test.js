import http from "k6/http";
import { check } from "k6";

export const options = {
  vus: 100,          // 100 virtual users
  duration: "30s",   // Run for 30 seconds
};

export default function () {
  const res = http.get("http://localhost:3000/api/admin/dashboard");

  check(res, {
    "Status is 200": (r) => r.status === 200,
  });
}