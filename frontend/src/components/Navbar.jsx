import React from "react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "products", label: "Products" },
  { id: "customers", label: "Customers" },
  { id: "orders", label: "Orders" },
];

export default function Navbar({ activeView, onNavigate, lowStockCount }) {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="brand-dot" />
        <span>Order Management</span>
      </div>

      <div className="navbar-links">
        {NAV_ITEMS.map(({ id, label }) => (
          <button
            key={id}
            className={`nav-link${activeView === id ? " active" : ""}`}
            onClick={() => onNavigate(id)}
            type="button"
          >
            {label}
            {id === "dashboard" && lowStockCount > 0 && (
              <span className="nav-badge">{lowStockCount}</span>
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
