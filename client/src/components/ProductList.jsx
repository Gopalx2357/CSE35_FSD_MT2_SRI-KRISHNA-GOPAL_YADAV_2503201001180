import React from 'react';
import ProductCard from './ProductCard.jsx';

function ProductList({
  products,
  loading,
  error,
  activeSearch,
  onClearSearch,
  onRetry,
  onSelectProduct,
  onAddToCart,
  addingProductId,
  cartMap,
}) {
  if (loading) {
    return (
      <div className="product-grid" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div className="product-card skeleton-card" key={idx}>
            <div className="skeleton skeleton-img" />
            <div className="product-body">
              <div className="skeleton skeleton-line short" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line medium" />
              <div className="skeleton skeleton-btn" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box error-box" role="alert">
        <h2>Could not load products</h2>
        <p>{error}</p>
        <p className="hint-text">
          Make sure the Express server is running on <code>http://localhost:5001</code>.
        </p>
        <button type="button" className="btn-primary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="state-box">
        <h2>No products found</h2>
        <p>
          {activeSearch
            ? `No results matched "${activeSearch}". Try a different keyword.`
            : 'There are currently no products available.'}
        </p>
        {activeSearch && (
          <button type="button" className="btn-secondary" onClick={onClearSearch}>
            Show all products
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onSelectProduct={onSelectProduct}
          onAddToCart={onAddToCart}
          isAdding={addingProductId === product.id}
          cartQuantity={cartMap[product.id] || 0}
        />
      ))}
    </div>
  );
}

export default ProductList;
