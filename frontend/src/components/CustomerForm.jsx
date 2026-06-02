import React, { useState } from "react";

export default function CustomerForm({ onSubmit, onCancel, busy }) {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "" });

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    });
  }

  return (
    <form className="form-grid modal-form" onSubmit={handleSubmit}>
      <label>
        <span>Full name</span>
        <input
          name="full_name"
          value={form.full_name}
          onChange={handleChange}
          placeholder="Ava Johnson"
          required
        />
      </label>
      <label>
        <span>Email</span>
        <input
          name="email"
          value={form.email}
          onChange={handleChange}
          type="email"
          placeholder="ava@example.com"
          required
        />
      </label>
      <label>
        <span>Phone</span>
        <input
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="+1 555 012 3456"
          required
        />
      </label>
      <div className="modal-form-actions full-width">
        <button className="ghost-button" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? "Saving..." : "Create customer"}
        </button>
      </div>
    </form>
  );
}
