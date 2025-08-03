// src/api/api.js
// Centralized API utility for backend REST integration

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export async function fetchItems() {
  const response = await fetch(`${API_BASE_URL}/items`);
  if (!response.ok) {
    throw new Error("Failed to fetch items");
  }
  return response.json();
}

// Add more API functions as needed
