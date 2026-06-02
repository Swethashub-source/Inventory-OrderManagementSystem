import React from 'react';

export default function Pagination({ page, totalPages, onPageChange, total }) {
  // Only hide when there are genuinely no records
  if (!total) return null;

  const maxVisible = 5;
  let start = Math.max(1, page - 2);
  let end   = Math.min(totalPages, start + maxVisible - 1);
  if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

  const pages = [];
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="pagination">
      <button
        className="page-btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        type="button"
      >
        ← Prev
      </button>

      <div className="page-numbers">
        {pages.map((p) => (
          <button
            key={p}
            className={`page-num${p === page ? ' active' : ''}`}
            onClick={() => onPageChange(p)}
            type="button"
          >
            {p}
          </button>
        ))}
      </div>

      <button
        className="page-btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        type="button"
      >
        Next →
      </button>
    </div>
  );
}
