import React, { useState } from "react";
import Pagination from "./Pagination";

const PAGE_SIZE = 5;

export default function ProductTable({
  products,
  onEdit,
  onDelete,
  busyId,
  emptyMessage = "No products yet.",
}) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = products.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Inventory</p>
          <h2>Product List</h2>
        </div>
        <span className="record-count">{products.length} items</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Stock</th>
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
              paginated.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>
                    <code className="sku-tag">{product.sku}</code>
                  </td>
                  <td>${Number(product.price).toFixed(2)}</td>
                  <td>
                    <span
                      className={
                        product.quantity <= 5
                          ? "badge badge-warning"
                          : "badge badge-success"
                      }
                    >
                      {product.quantity}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="ghost-button"
                        type="button"
                        onClick={() => onEdit(product)}
                      >
                        Edit
                      </button>
                      <button
                        className="danger-button"
                        type="button"
                        onClick={() => onDelete(product.id)}
                        disabled={busyId === product.id}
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
        total={products.length}
      />
    </section>
  );
}
