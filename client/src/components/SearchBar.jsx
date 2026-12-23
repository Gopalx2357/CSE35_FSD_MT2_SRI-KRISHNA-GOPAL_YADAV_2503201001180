import React from 'react';

function SearchBar({ value, onChange, onSubmit, onClear }) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <form className="search-bar" onSubmit={handleFormSubmit} role="search">
      <svg
        className="search-icon"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search products (e.g. phone, laptop, watch)..."
        aria-label="Search products"
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          onClick={onClear}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
      <button type="submit" className="search-btn">
        Search
      </button>
    </form>
  );
}

export default SearchBar;
