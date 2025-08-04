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


export async function createItem(data) {
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("pricePerUnit", data.pricePerUnit);
  formData.append("unit", data.unit);
  if (data.image) formData.append("image", data.image);
  const response = await fetch(`${API_BASE_URL}/items`, {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    throw new Error("Failed to create item");
  }
  return response.json();
}

export async function updateItem(id, data) {
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("priceperunit", data.pricePerUnit); // must match backend field
  formData.append("unit", data.unit);
  if (data.image) formData.append("image", data.image);
  const response = await fetch(`${API_BASE_URL}/items/${id}`, {
    method: "PUT",
    body: formData,
  });
  if (!response.ok) {
    throw new Error("Failed to update item");
  }
  return response.json();
}

export async function deleteItem(id) {
  const response = await fetch(`${API_BASE_URL}/items/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete item");
  }
  return response.json();
}
