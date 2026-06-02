import React, { useState } from "react";
import Pagination from "./Pagination";

const PAGE_SIZE = 5;

export default function CustomerTable({
  customers,
  onDelete,
  busyId,
  emptyMessage = "No customers yet.",
}) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(customers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = customers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">People</p>
          <h2>Customer List</h2>
        </div>
        <span className="record-count">{customers.length} customers</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-cell">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginated.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.full_name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="danger-button"
                        type="button"
                        onClick={() => onDelete(customer.id)}
                        disabled={busyId === customer.id}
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
        total={customers.length}
      />
    </section>
  );
}
