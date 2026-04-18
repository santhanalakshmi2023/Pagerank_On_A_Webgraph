const API_BASE = "http://localhost:8080/api";

async function fetchAPI(endpoint) {
  const res = await fetch(API_BASE + endpoint);
  if (!res.ok) throw new Error("API error " + res.status);
  return res.json();
}