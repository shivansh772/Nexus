const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

const getToken = () => localStorage.getItem("nexus-token");

export const api = async <T>(path: string, init?: RequestInit) => {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Request failed");
  }

  return (await response.json()) as T;
};
