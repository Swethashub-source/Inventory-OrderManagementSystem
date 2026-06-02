import React from "react";

export default function PageControls({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  sortValue,
  onSortChange,
  sortOptions,
  actionLabel,
  onAction,
  actionNote,
  countLabel,
}) {
  return (
    <section className="panel page-controls">
      <div className="page-controls-main">
        <label className="search-field">
          <span>Search</span>
          <input
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
          />
        </label>

        <label className="search-field sort-field">
          <span>Sort</span>
          <select
            value={sortValue}
            onChange={(event) => onSortChange(event.target.value)}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="page-controls-side">
        {countLabel ? <span className="record-count">{countLabel}</span> : null}
        <button className="primary-button" type="button" onClick={onAction}>
          {actionLabel}
        </button>
        {actionNote ? <p className="control-note">{actionNote}</p> : null}
      </div>
    </section>
  );
}
