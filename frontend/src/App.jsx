import React, { useEffect, useMemo, useState } from "react";

import CustomerForm from "./components/CustomerForm";
import CustomerTable from "./components/CustomerTable";
import Modal from "./components/Modal";
import Navbar from "./components/Navbar";
import OrderForm from "./components/OrderForm";
import OrderTable from "./components/OrderTable";
import PageControls from "./components/PageControls";
import ProductForm from "./components/ProductForm";
import ProductTable from "./components/ProductTable";
import {
  createCustomer,
  createOrder,
  createProduct,
  deleteCustomer,
  deleteOrder,
  deleteProduct,
  getSummary,
  listCustomers,
  listOrders,
  listProducts,
  updateProduct,
} from "./lib/api";

const STORAGE_KEY = "oms-active-view";
const DEFAULT_SORTS = {
  products: "created_desc",
  customers: "created_desc",
  orders: "created_desc",
};

const PRODUCT_SORT_OPTIONS = [
  { value: "created_desc", label: "Newest first" },
  { value: "created_asc", label: "Oldest first" },
  { value: "name_asc", label: "Name A-Z" },
  { value: "name_desc", label: "Name Z-A" },
  { value: "stock_desc", label: "Highest stock" },
];

const CUSTOMER_SORT_OPTIONS = [
  { value: "created_desc", label: "Newest first" },
  { value: "created_asc", label: "Oldest first" },
  { value: "name_asc", label: "Name A-Z" },
  { value: "name_desc", label: "Name Z-A" },
];

const ORDER_SORT_OPTIONS = [
  { value: "created_desc", label: "Newest first" },
  { value: "created_asc", label: "Oldest first" },
  { value: "total_desc", label: "Highest total" },
  { value: "total_asc", label: "Lowest total" },
];

function readStoredView() {
  if (typeof window === "undefined") return "dashboard";
  return window.localStorage.getItem(STORAGE_KEY) || "dashboard";
}

function normalize(value) {
  return String(value ?? "").toLowerCase();
}

function filterRows(rows, query, selectors) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return rows;

  return rows.filter((row) =>
    selectors.some((selector) => normalize(selector(row)).includes(normalized)),
  );
}

function sortRows(rows, sortKey, sortMap) {
  const sorter = sortMap[sortKey] || sortMap.created_desc;
  return [...rows].sort(sorter);
}

function byDateCreated(direction = "desc") {
  return (a, b) => {
    const left = new Date(a.created_at).getTime();
    const right = new Date(b.created_at).getTime();
    return direction === "asc" ? left - right : right - left;
  };
}

function App() {
  const [activeView, setActiveView] = useState(readStoredView);
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [search, setSearch] = useState({
    products: "",
    customers: "",
    orders: "",
  });
  const [sorts, setSorts] = useState(DEFAULT_SORTS);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, activeView);
  }, [activeView]);

  useEffect(() => {
    void loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [summaryData, productData, customerData, orderData] =
        await Promise.all([
          getSummary(),
          listProducts(),
          listCustomers(),
          listOrders(),
        ]);
      setSummary(summaryData);
      setProducts(productData);
      setCustomers(customerData);
      setOrders(orderData);
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  }

  async function refreshData() {
    const [summaryData, productData, customerData, orderData] =
      await Promise.all([
        getSummary(),
        listProducts(),
        listCustomers(),
        listOrders(),
      ]);
    setSummary(summaryData);
    setProducts(productData);
    setCustomers(customerData);
    setOrders(orderData);
  }

  function navigate(view) {
    setActiveView(view);
    setModal(null);
  }

  function openProductCreate() {
    setModal({ kind: "product", mode: "create", item: null });
  }

  function openProductEdit(product) {
    setModal({ kind: "product", mode: "edit", item: product });
  }

  function openCustomerCreate() {
    setModal({ kind: "customer", mode: "create", item: null });
  }

  function openOrderCreate() {
    setModal({ kind: "order", mode: "create", item: null });
  }

  function openOrderDetails(order) {
    setModal({ kind: "order-details", item: order });
  }

  function openDeleteConfirm(kind, item) {
    setModal({ kind: "delete", target: kind, item });
  }

  function closeModal() {
    setModal(null);
  }

  async function handleProductSubmit(payload) {
    if (modal?.kind !== "product") return;
    setBusyAction("product");
    setStatus({ type: "", message: "" });
    try {
      if (modal.mode === "edit" && modal.item) {
        await updateProduct(modal.item.id, payload);
        setStatus({ type: "success", message: "Product updated." });
      } else {
        await createProduct(payload);
        setStatus({ type: "success", message: "Product created." });
      }
      closeModal();
      await refreshData();
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setBusyAction("");
    }
  }

  async function handleCustomerSubmit(payload) {
    setBusyAction("customer");
    setStatus({ type: "", message: "" });
    try {
      await createCustomer(payload);
      setStatus({ type: "success", message: "Customer created." });
      closeModal();
      await refreshData();
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setBusyAction("");
    }
  }

  async function handleOrderSubmit(payload) {
    setBusyAction("order");
    setStatus({ type: "", message: "" });
    try {
      await createOrder(payload);
      setStatus({
        type: "success",
        message: "Order placed and stock updated.",
      });
      closeModal();
      await refreshData();
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setBusyAction("");
    }
  }

  async function confirmDelete() {
    if (!modal?.item) return;

    const { target, item } = modal;
    setBusyAction(`delete-${target}`);
    setStatus({ type: "", message: "" });

    try {
      if (target === "product") {
        await deleteProduct(item.id);
        setStatus({ type: "success", message: "Product deleted." });
      } else if (target === "customer") {
        await deleteCustomer(item.id);
        setStatus({ type: "success", message: "Customer deleted." });
      } else if (target === "order") {
        await deleteOrder(item.id);
        setStatus({
          type: "success",
          message: "Order deleted and stock restored.",
        });
      }
      closeModal();
      await refreshData();
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setBusyAction("");
    }
  }

  const lowStockProducts = summary?.low_stock_products || [];
  const lowStockCount = products.length > 0 ? lowStockProducts.length : 0;

  const visibleProducts = useMemo(() => {
    const filtered = filterRows(products, search.products, [
      (product) => product.name,
      (product) => product.sku,
    ]);

    return sortRows(filtered, sorts.products, {
      created_desc: byDateCreated("desc"),
      created_asc: byDateCreated("asc"),
      name_asc: (a, b) => a.name.localeCompare(b.name),
      name_desc: (a, b) => b.name.localeCompare(a.name),
      stock_desc: (a, b) => b.quantity - a.quantity,
    });
  }, [products, search.products, sorts.products]);

  const visibleCustomers = useMemo(() => {
    const filtered = filterRows(customers, search.customers, [
      (customer) => customer.full_name,
      (customer) => customer.email,
      (customer) => customer.phone,
    ]);

    return sortRows(filtered, sorts.customers, {
      created_desc: byDateCreated("desc"),
      created_asc: byDateCreated("asc"),
      name_asc: (a, b) => a.full_name.localeCompare(b.full_name),
      name_desc: (a, b) => b.full_name.localeCompare(a.full_name),
    });
  }, [customers, search.customers, sorts.customers]);

  const visibleOrders = useMemo(() => {
    const filtered = filterRows(orders, search.orders, [
      (order) => order.customer_name,
      (order) => order.customer_email,
      (order) => order.status,
      (order) => `#${order.id}`,
      (order) => (order.items || []).map((item) => item.product_name).join(" "),
    ]);

    return sortRows(filtered, sorts.orders, {
      created_desc: byDateCreated("desc"),
      created_asc: byDateCreated("asc"),
      total_desc: (a, b) => Number(b.total_amount) - Number(a.total_amount),
      total_asc: (a, b) => Number(a.total_amount) - Number(b.total_amount),
    });
  }, [orders, search.orders, sorts.orders]);

  const renderDashboard = () => (
    <>
      <div className="page-header">
        <p className="eyebrow">Overview</p>
        <h1>Dashboard</h1>
        <p className="page-sub">
          Track your inventory, customers, and orders at a glance.
        </p>
      </div>

      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon">📦</div>
          <span>Total Products</span>
          <strong>{loading ? "–" : (summary?.total_products ?? 0)}</strong>
        </article>
        <article className="stat-card">
          <div className="stat-icon">👥</div>
          <span>Total Customers</span>
          <strong>{loading ? "–" : (summary?.total_customers ?? 0)}</strong>
        </article>
        <article className="stat-card">
          <div className="stat-icon">🛒</div>
          <span>Orders Placed</span>
          <strong>{loading ? "–" : (summary?.total_orders ?? 0)}</strong>
        </article>
        {products.length > 0 ? (
          <article className="stat-card accent">
            <div className="stat-icon">⚠️</div>
            <span>Low Stock Items</span>
            <strong>{loading ? "–" : lowStockCount}</strong>
          </article>
        ) : null}
      </section>

      <section className="panel low-stock-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Alerts</p>
            <h2>Low Stock Products</h2>
          </div>
          {products.length > 0 && lowStockCount > 0 ? (
            <span className="badge badge-warning">
              {lowStockCount} alert{lowStockCount > 1 ? "s" : ""}
            </span>
          ) : null}
        </div>

        {products.length === 0 ? (
          <div className="low-stock-empty low-stock-cta">
            <p className="empty-state">No low stock alerts right now.</p>
            <button
              type="button"
              className="primary-button"
              onClick={() => navigate("products")}
            >
              Go to Products
            </button>
          </div>
        ) : lowStockProducts.length ? (
          <ul className="alert-list">
            {lowStockProducts.map((product) => (
              <li key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <p>{product.sku}</p>
                </div>
                <span className="badge badge-warning">
                  {product.quantity} left
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state">
            Inventory is healthy — no low stock alerts right now.
          </p>
        )}
      </section>
    </>
  );

  const renderProducts = () => (
    <>
      <div className="page-header">
        <p className="eyebrow">Inventory</p>
        <h1>Products</h1>
        <p className="page-sub">
          Manage your catalog, search by name or SKU, and sort by freshness.
        </p>
      </div>

      <PageControls
        searchValue={search.products}
        onSearchChange={(value) =>
          setSearch((current) => ({ ...current, products: value }))
        }
        searchPlaceholder="Search products by name or SKU"
        sortValue={sorts.products}
        onSortChange={(value) =>
          setSorts((current) => ({ ...current, products: value }))
        }
        sortOptions={PRODUCT_SORT_OPTIONS}
        actionLabel="Create product"
        onAction={openProductCreate}
        actionNote="Use the modal to add or edit records without leaving the table."
        countLabel={`${visibleProducts.length} visible / ${products.length} total`}
      />

      <ProductTable
        products={visibleProducts}
        onEdit={openProductEdit}
        onDelete={(id) =>
          openDeleteConfirm(
            "product",
            products.find((product) => product.id === id),
          )
        }
        busyId={
          modal?.kind === "delete" && modal.target === "product"
            ? modal.item?.id
            : null
        }
        emptyMessage={
          search.products
            ? "No products match your search."
            : "No products yet."
        }
      />
    </>
  );

  const renderCustomers = () => (
    <>
      <div className="page-header">
        <p className="eyebrow">People</p>
        <h1>Customers</h1>
        <p className="page-sub">Register and manage your customer base.</p>
      </div>

      <PageControls
        searchValue={search.customers}
        onSearchChange={(value) =>
          setSearch((current) => ({ ...current, customers: value }))
        }
        searchPlaceholder="Search customers by name, email, or phone"
        sortValue={sorts.customers}
        onSortChange={(value) =>
          setSorts((current) => ({ ...current, customers: value }))
        }
        sortOptions={CUSTOMER_SORT_OPTIONS}
        actionLabel="Create customer"
        onAction={openCustomerCreate}
        actionNote="Capture the buyer once, then reuse their profile for orders."
        countLabel={`${visibleCustomers.length} visible / ${customers.length} total`}
      />

      <CustomerTable
        customers={visibleCustomers}
        onDelete={(id) =>
          openDeleteConfirm(
            "customer",
            customers.find((customer) => customer.id === id),
          )
        }
        busyId={
          modal?.kind === "delete" && modal.target === "customer"
            ? modal.item?.id
            : null
        }
        emptyMessage={
          search.customers
            ? "No customers match your search."
            : "No customers yet."
        }
      />
    </>
  );

  const renderOrders = () => (
    <>
      <div className="page-header">
        <p className="eyebrow">Activity</p>
        <h1>Orders</h1>
        <p className="page-sub">
          Create orders, search by customer or product, and sort by creation
          date.
        </p>
      </div>

      <PageControls
        searchValue={search.orders}
        onSearchChange={(value) =>
          setSearch((current) => ({ ...current, orders: value }))
        }
        searchPlaceholder="Search orders by customer, status, or product"
        sortValue={sorts.orders}
        onSortChange={(value) =>
          setSorts((current) => ({ ...current, orders: value }))
        }
        sortOptions={ORDER_SORT_OPTIONS}
        actionLabel="Create order"
        onAction={openOrderCreate}
        actionNote="Orders reduce stock automatically and can be inspected in a modal."
        countLabel={`${visibleOrders.length} visible / ${orders.length} total`}
      />

      <OrderTable
        orders={visibleOrders}
        selectedOrderId={null}
        onView={openOrderDetails}
        onDelete={(id) =>
          openDeleteConfirm(
            "order",
            orders.find((order) => order.id === id),
          )
        }
        busyId={
          modal?.kind === "delete" && modal.target === "order"
            ? modal.item?.id
            : null
        }
        emptyMessage={
          search.orders ? "No orders match your search." : "No orders yet."
        }
      />
    </>
  );

  return (
    <div className="app-shell">
      <Navbar
        activeView={activeView}
        onNavigate={navigate}
        lowStockCount={lowStockCount}
      />

      {status.message ? (
        <div className={`flash ${status.type}`}>
          <span>{status.message}</span>
          <button
            className="flash-close"
            type="button"
            onClick={() => setStatus({ type: "", message: "" })}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ) : null}

      {activeView === "dashboard" && renderDashboard()}
      {activeView === "products" && renderProducts()}
      {activeView === "customers" && renderCustomers()}
      {activeView === "orders" && renderOrders()}

      {modal?.kind === "product" ? (
        <Modal
          title={modal.mode === "edit" ? "Edit product" : "Create product"}
          description="Update inventory values without leaving the table view."
          onClose={closeModal}
          maxWidth="760px"
        >
          <ProductForm
            key={`${modal.mode}-${modal.item?.id || "new"}`}
            selectedProduct={modal.item}
            onSubmit={handleProductSubmit}
            onCancel={closeModal}
            busy={busyAction === "product"}
          />
        </Modal>
      ) : null}

      {modal?.kind === "customer" ? (
        <Modal
          title="Create customer"
          description="Capture a new customer profile for later orders."
          onClose={closeModal}
          maxWidth="720px"
        >
          <CustomerForm
            onSubmit={handleCustomerSubmit}
            onCancel={closeModal}
            busy={busyAction === "customer"}
          />
        </Modal>
      ) : null}

      {modal?.kind === "order" ? (
        <Modal
          title="Create order"
          description="Choose a customer, add products, and let the backend calculate totals."
          onClose={closeModal}
          maxWidth="920px"
        >
          <OrderForm
            key="create-order"
            customers={customers}
            products={products}
            onSubmit={handleOrderSubmit}
            onCancel={closeModal}
            busy={busyAction === "order"}
          />
        </Modal>
      ) : null}

      {modal?.kind === "order-details" ? (
        <Modal
          title={`Order #${modal.item.id}`}
          description={`${modal.item.customer_name} • ${modal.item.customer_email}`}
          onClose={closeModal}
          maxWidth="900px"
        >
          <div className="details-card">
            <div className="details-top">
              <div>
                <strong>{modal.item.customer_name}</strong>
                <p>{modal.item.customer_email}</p>
                <p>
                  Created: {new Date(modal.item.created_at).toLocaleString()}
                </p>
              </div>
              <div>
                <span className="badge badge-success">{modal.item.status}</span>
                <strong className="total-amount">
                  ${Number(modal.item.total_amount).toFixed(2)}
                </strong>
              </div>
            </div>
            <ul className="line-items">
              {modal.item.items.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.product_name}</strong>
                    <p>{item.sku}</p>
                  </div>
                  <div>
                    <span>
                      {item.quantity} × ${Number(item.unit_price).toFixed(2)}
                    </span>
                    <strong>${Number(item.line_total).toFixed(2)}</strong>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Modal>
      ) : null}

      {modal?.kind === "delete" && modal.item ? (
        <Modal
          title={`Delete ${modal.target}`}
          description={`This will permanently remove the selected ${modal.target}.`}
          onClose={closeModal}
          maxWidth="600px"
        >
          <div className="delete-modal">
            <p>
              Are you sure you want to delete{" "}
              <strong>
                {modal.target === "customer"
                  ? modal.item.full_name
                  : modal.item.name || `#${modal.item.id}`}
              </strong>
              ?
            </p>
            <p className="muted-copy">
              {modal.target === "order"
                ? "Deleting an order restores the stock for the items included in it."
                : "This action cannot be undone."}
            </p>
            <div className="modal-form-actions">
              <button
                className="ghost-button"
                type="button"
                onClick={closeModal}
              >
                Cancel
              </button>
              <button
                className="danger-button"
                type="button"
                onClick={confirmDelete}
              >
                {busyAction === `delete-${modal.target}`
                  ? "Deleting..."
                  : "Delete"}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

export default App;
