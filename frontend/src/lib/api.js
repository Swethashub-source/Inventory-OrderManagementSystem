const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.detail || data?.message || "Request failed";
    throw new Error(
      Array.isArray(message)
        ? message.map((entry) => entry.msg || entry.message).join(", ")
        : message,
    );
  }

  return data;
}

export function getSummary() {
  return request("/dashboard/summary");
}

export function listProducts() {
  return request("/products");
}

export function createProduct(payload) {
  return request("/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateProduct(id, payload) {
  return request(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(id) {
  return request(`/products/${id}`, { method: "DELETE" });
}

export function listCustomers() {
  return request("/customers");
}

export function createCustomer(payload) {
  return request("/customers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteCustomer(id) {
  return request(`/customers/${id}`, { method: "DELETE" });
}

export function listOrders() {
  return request("/orders");
}

export function getOrder(id) {
  return request(`/orders/${id}`);
}

export function createOrder(payload) {
  return request("/orders", { method: "POST", body: JSON.stringify(payload) });
}

export function deleteOrder(id) {
  return request(`/orders/${id}`, { method: "DELETE" });
}
