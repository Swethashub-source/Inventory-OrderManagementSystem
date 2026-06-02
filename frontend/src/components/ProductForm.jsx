import React, { useEffect, useState } from "react";

export default function ProductForm({
  selectedProduct,
  onSubmit,
  onCancel,
  busy,
}) {
  const [form, setForm] = useState({
    name: "",
    sku: "",
    price: "",
    quantity: "",
  });
  const isEditing = Boolean(selectedProduct);

  useEffect(() => {
    if (selectedProduct) {
      setForm({
        name: selectedProduct.name,
        sku: selectedProduct.sku,
        price: String(selectedProduct.price),
        quantity: String(selectedProduct.quantity),
      });
    } else {
      setForm({ name: "", sku: "", price: "", quantity: "" });
    }
  }, [selectedProduct]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity),
    });
  }

  return (
    <form className="form-grid modal-form" onSubmit={handleSubmit}>
      <label>
        <span>Name</span>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Organic Rice"
          required
        />
      </label>
      <label>
        <span>SKU</span>
        <input
          name="sku"
          value={form.sku}
          onChange={handleChange}
          placeholder="RICE-001"
          required
        />
      </label>
      <label>
        <span>Price</span>
        <input
          name="price"
          value={form.price}
          onChange={handleChange}
          type="number"
          step="0.01"
          min="0"
          required
        />
      </label>
      <label>
        <span>Quantity</span>
        <input
          name="quantity"
          value={form.quantity}
          onChange={handleChange}
          type="number"
          min="0"
          required
        />
      </label>
      <div className="modal-form-actions full-width">
        <button className="ghost-button" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? "Saving..." : isEditing ? "Update product" : "Create product"}
        </button>
      </div>
    </form>
  );
}
