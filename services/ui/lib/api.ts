export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export async function fetchTrends() {
  const res = await fetch(`${API_URL}/trends`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch trends");
  return res.json();
}
