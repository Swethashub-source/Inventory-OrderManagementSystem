import React, { useState } from "react";
import Pagination from "./Pagination";

const PAGE_SIZE = 5;

export default function OrderTable({
  orders,
  selectedOrderId,
  onView,
  onDelete,
  busyId,
  emptyMessage = "No orders yet.",
}) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = orders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <section className="panel order-list-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Activity</p>
          <h2>Orders</h2>
        </div>
        <span className="record-count">{orders.length} orders</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-cell">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginated.map((order) => (
                <tr
                  key={order.id}
                  className={selectedOrderId === order.id ? "row-selected" : ""}
                >
                  <td>
                    <strong>#{order.id}</strong>
                  </td>
                  <td>{order.customer_name}</td>
                  <td>${Number(order.total_amount).toFixed(2)}</td>
                  <td>
                    <span className="badge badge-success">{order.status}</span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="ghost-button"
                        type="button"
                        onClick={() => onView(order)}
                      >
                        View
                      </button>
                      <button
                        className="danger-button"
                        type="button"
                        onClick={() => onDelete(order.id)}
                        disabled={busyId === order.id}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={safePage}
        totalPages={totalPages}
        onPageChange={setPage}
        total={orders.length}
      />
    </section>
  );
}
