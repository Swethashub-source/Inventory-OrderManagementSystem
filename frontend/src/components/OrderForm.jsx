import React, { useEffect, useState } from "react";

const emptyItem = { product_id: "", quantity: 1 };

export default function OrderForm({
  customers,
  products,
  onSubmit,
  onCancel,
  busy,
}) {
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([{ ...emptyItem }]);

  useEffect(() => {
    if (customers.length > 0 && !customerId) {
      setCustomerId(String(customers[0].id));
    }
  }, [customers, customerId]);

  function updateItem(index, field, value) {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  function addItem() {
    setItems((current) => [...current, { ...emptyItem }]);
  }

  function removeItem(index) {
    setItems((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    );
  }

  function submit(event) {
    event.preventDefault();
    onSubmit({
      customer_id: Number(customerId),
      items: items
        .filter((item) => item.product_id)
        .map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
        })),
    });
  }

  return (
    <form className="order-form modal-form" onSubmit={submit}>
      <label>
        <span>Customer</span>
        <select
          value={customerId}
          onChange={(event) => setCustomerId(event.target.value)}
          required
        >
          <option value="">Select a customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.full_name} - {customer.email}
            </option>
          ))}
        </select>
      </label>

      <div className="order-items">
        {items.map((item, index) => (
          <div className="order-item-row" key={`${index}-${item.product_id}`}>
            <label>
              <span>Product</span>
              <select
                value={item.product_id}
                onChange={(event) =>
                  updateItem(index, "product_id", event.target.value)
                }
                required
              >
                <option value="">Select product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.quantity} in stock)
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Qty</span>
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(event) =>
                  updateItem(index, "quantity", event.target.value)
                }
                required
              />
            </label>
            <button
              className="secondary-button"
              type="button"
              onClick={() => removeItem(index)}
              disabled={items.length === 1}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="inline-actions">
        <button className="ghost-button" type="button" onClick={addItem}>
          Add line item
        </button>
        <div className="form-action-cluster">
          <button className="ghost-button" type="button" onClick={onCancel}>
            Cancel
          </button>
          <button
            className="primary-button"
            type="submit"
            disabled={busy || customers.length === 0 || products.length === 0}
          >
            {busy ? "Submitting..." : "Place order"}
          </button>
        </div>
      </div>
    </form>
  );
}
